import os
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from audio_service import generate_audio_mp3
from auth import (
    LoginRequest,
    UserAccount,
    authenticate_user,
    create_session,
    get_session_user,
    revoke_session,
)
from evaluator import (
    compute_run_evaluation,
    get_eval_summary,
    record_eval_run,
    run_verifier_benchmark,
)
from extractor import extract_text_from_file, get_pdf_page_count
from llm_service import DischargeExplanation, explain_discharge_summary_with_meta
from verifier import inject_simulated_hallucination, verify_explanation
from fastapi.middleware.cors import CORSMiddleware


load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")

app = FastAPI(title="MediExplain AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://vigneshsindhe.github.io",  # Only origin, no path
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


class TTSRequest(BaseModel):
    text: str
    language: str = "kn"


class SignOffRequest(BaseModel):
    status: str  # "approved" | "flagged"
    notes: str = ""


def _extract_bearer_token(authorization: Optional[str] = Header(None)) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1].strip()
    return None


def _get_current_user(authorization: Optional[str] = Header(None)) -> UserAccount:
    token = _extract_bearer_token(authorization)
    user = get_session_user(token)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Please sign in as a Patient or Doctor.",
        )
    return user


def _build_patient_explanation(explanation: DischargeExplanation, verification: Dict[str, Any]) -> Dict[str, Any]:
    """Return a simplified, patient-focused payload without clinical audit internals."""
    item_results = verification.get("item_results") or []
    simplified_meds: List[Dict[str, Any]] = []
    for idx, med in enumerate(explanation.medicine_timetable):
        ver_entry = item_results[idx] if idx < len(item_results) else {"verified": True}
        simplified_meds.append(
            {
                "drug_name_regional": med.drug_name_regional,
                "dose_regional": med.dose_regional,
                "morning": med.morning,
                "afternoon": med.afternoon,
                "night": med.night,
                "duration_regional": med.duration_regional,
                "verified": bool(ver_entry.get("verified", True)),
            }
        )

    flagged = verification.get("flagged_items") or []
    return {
        "summary_lines": [{"text_regional": line.text_regional} for line in explanation.summary_lines],
        "recovery_tips_regional": [
            {"text_regional": tip.text_regional} for tip in explanation.recovery_tips_regional
        ],
        "allergies_regional": list(explanation.allergies_regional),
        "medicine_timetable": simplified_meds,
        "danger_signs": [{"text_regional": sign.text_regional} for sign in explanation.danger_signs],
        "safety_summary": {
            "all_verified": bool(verification.get("all_verified", True)),
            "flagged_count": len(flagged),
            "flagged_drugs": [item.get("english_drug_name", "") for item in flagged],
        },
    }


@app.get("/")
async def serve_dashboard():
    index_path = os.path.join(STATIC_DIR, "index.html")
    if not os.path.exists(index_path):
        raise HTTPException(status_code=404, detail="Dashboard UI not found.")
    return FileResponse(index_path)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.post("/api/auth/login")
async def login(payload: LoginRequest):
    user = authenticate_user(payload.username, payload.password, payload.role)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials or selected portal role.",
        )
    token = create_session(user)
    return {"token": token, "user": user.model_dump()}


@app.post("/api/auth/logout")
async def logout(authorization: Optional[str] = Header(None)):
    revoke_session(_extract_bearer_token(authorization))
    return {"status": "signed_out"}


@app.get("/api/auth/me")
async def get_me(user: UserAccount = Depends(_get_current_user)):
    return {"user": user.model_dump()}


@app.post("/api/inspect-file")
async def inspect_file(
    file: UploadFile = File(...),
    user: UserAccount = Depends(_get_current_user),
):
    """Inspect uploaded file metadata (e.g., page count for multi-page PDFs)."""
    filename = file.filename or "document"
    ext = os.path.splitext(filename.lower())[1]
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if ext == ".pdf":
        try:
            page_count = get_pdf_page_count(file_bytes)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not read PDF: {exc}") from exc
        return {"filename": filename, "page_count": max(1, page_count)}

    if ext in {".txt", ".jpg", ".jpeg", ".png"}:
        return {"filename": filename, "page_count": 1}

    raise HTTPException(
        status_code=400,
        detail=f"Unsupported file format '{ext}'. Please upload .pdf, .txt, .jpg, or .png.",
    )


@app.post("/api/explain")
async def explain_report(
    file: Optional[UploadFile] = File(None),
    text_input: Optional[str] = Form(None),
    language: str = Form("kn"),
    page_number: int = Form(1),
    simulate_hallucination: bool = Form(False),
    user: UserAccount = Depends(_get_current_user),
):
    """Extract text, generate regional explanation via Gemini, and tailor response to user role."""
    try:
        if file is not None and file.filename:
            file_bytes = await file.read()
            if not file_bytes:
                raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            extracted_text, total_pages, extraction_method = extract_text_from_file(
                file_bytes=file_bytes,
                filename=file.filename,
                page_number=page_number,
            )
        elif text_input and text_input.strip():
            extracted_text = text_input.strip()
            total_pages = 1
            extraction_method = "pasted_text"
        else:
            raise HTTPException(
                status_code=400,
                detail="Please upload a discharge summary file or paste report text.",
            )

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text could be extracted from the document.",
            )

        explanation, telemetry = explain_discharge_summary_with_meta(extracted_text, language)

        # Hallucination simulation QA control is restricted to clinicians
        simulated = bool(simulate_hallucination and user.role == "doctor")
        if simulated:
            explanation = inject_simulated_hallucination(explanation, language)

        verification = verify_explanation(explanation, extracted_text)
        evaluation = compute_run_evaluation(
            explanation=explanation,
            verification=verification,
            source_english_text=extracted_text,
            telemetry=telemetry,
            language=language,
            extraction_method=extraction_method,
            simulated_hallucination=simulated,
        )
        record_eval_run(evaluation)

        if user.role == "doctor":
            return {
                "role": "doctor",
                "language": language,
                "page_number": page_number,
                "total_pages": total_pages,
                "extraction_method": extraction_method,
                "extracted_text": extracted_text,
                "explanation": explanation.model_dump(),
                "verification": verification,
                "evaluation": evaluation,
            }

        patient_payload = _build_patient_explanation(explanation, verification)
        return {
            "role": "patient",
            "language": language,
            "page_number": page_number,
            "total_pages": total_pages,
            "explanation": patient_payload,
            "safety_summary": patient_payload["safety_summary"],
        }
    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        msg = str(exc)
        if "429" in msg or "503" in msg or "504" in msg or "RESOURCE_EXHAUSTED" in msg or "UNAVAILABLE" in msg:
            raise HTTPException(
                status_code=503,
                detail="Gemini AI service is temporarily busy or rate-limited. Please wait a few seconds and try again.",
            ) from exc
        raise HTTPException(status_code=500, detail=f"Processing failed: {exc}") from exc


@app.post("/api/doctor/signoff")
async def doctor_signoff(
    payload: SignOffRequest,
    user: UserAccount = Depends(_get_current_user),
):
    """Record clinical sign-off status (restricted to Doctor role)."""
    if user.role != "doctor":
        raise HTTPException(
            status_code=403,
            detail="Only authenticated clinicians can sign off on discharge translations.",
        )
    if payload.status not in {"approved", "flagged"}:
        raise HTTPException(status_code=400, detail="Status must be 'approved' or 'flagged'.")
    return {
        "status": payload.status,
        "notes": payload.notes.strip(),
        "signed_by": user.full_name,
        "clinician_id": user.subtitle,
    }


@app.get("/api/doctor/metrics")
async def doctor_metrics(user: UserAccount = Depends(_get_current_user)):
    """Return session-level model evaluation metrics (restricted to Doctor role)."""
    if user.role != "doctor":
        raise HTTPException(
            status_code=403,
            detail="Only authenticated clinicians can view model evaluation metrics.",
        )
    return get_eval_summary()


@app.post("/api/doctor/run-benchmark")
async def doctor_run_benchmark(user: UserAccount = Depends(_get_current_user)):
    """Run deterministic offline safety-verifier benchmark (restricted to Doctor role)."""
    if user.role != "doctor":
        raise HTTPException(
            status_code=403,
            detail="Only authenticated clinicians can run the verification benchmark.",
        )
    return run_verifier_benchmark()


@app.post("/api/tts")
async def text_to_speech(
    payload: TTSRequest,
    user: UserAccount = Depends(_get_current_user),
):
    """Generate MP3 audio in the selected regional language using gTTS."""
    try:
        mp3_bytes = generate_audio_mp3(payload.text, payload.language)
        return Response(
            content=mp3_bytes,
            media_type="audio/mpeg",
            headers={"Content-Disposition": "inline; filename=mediexplain_summary.mp3"},
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Audio generation failed: {exc}") from exc
