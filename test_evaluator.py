from fastapi.testclient import TestClient

from evaluator import compute_run_evaluation, run_verifier_benchmark
from llm_service import DischargeExplanation, MedicineItem, TranslatedLine
from main import app
from verifier import verify_explanation


client = TestClient(app)


def test_compute_run_evaluation_citation_grounding():
    source = (
        "DISCHARGE SUMMARY\n"
        "Diagnosis: Acute Appendicitis.\n"
        "1. Tab. Paracetamol 500 mg - 1 tab morning for 5 days.\n"
        "Danger Signs: High fever above 101F."
    )
    exp = DischargeExplanation(
        summary_lines=[
            TranslatedLine(text_regional="ಸಾರಾಂಶ", source_sentence="Diagnosis: Acute Appendicitis.")
        ],
        medicine_timetable=[
            MedicineItem(
                drug_name_regional="ಪ್ಯಾರಾಸಿಟಮಾಲ್",
                english_drug_name="Paracetamol",
                dose_regional="500 mg",
                english_dose="500 mg",
                morning="1",
                afternoon="—",
                night="—",
                duration_regional="5 days",
                source_sentence="Tab. Paracetamol 500 mg - 1 tab morning for 5 days.",
            )
        ],
        danger_signs=[
            TranslatedLine(text_regional="ಜ್ವರ", source_sentence="Danger Signs: High fever above 101F.")
        ],
    )
    ver = verify_explanation(exp, source)
    ev = compute_run_evaluation(
        explanation=exp,
        verification=ver,
        source_english_text=source,
        telemetry={
            "model_used": "gemini-3.5-flash-lite",
            "latency_ms": 840,
            "attempts": 1,
            "input_tokens": 220,
            "output_tokens": 180,
            "total_tokens": 400,
        },
        language="kn",
        extraction_method="pasted_text",
        simulated_hallucination=False,
    )
    assert ev["citation_grounding_pct"] == 100.0
    assert ev["drug_match_score_pct"] == 100.0
    assert ev["dose_accuracy_pct"] == 100.0
    assert ev["total_tokens"] == 400


def test_offline_benchmark_passes_all_cases():
    bench = run_verifier_benchmark()
    assert bench["total_cases"] == 4
    assert bench["passed_cases"] == 4
    assert bench["pass_rate_pct"] == 100.0


def test_doctor_metrics_and_benchmark_role_access():
    pt_tok = client.post(
        "/api/auth/login",
        json={"username": "patient@mediexplain.ai", "password": "patient123", "role": "patient"},
    ).json()["token"]
    doc_tok = client.post(
        "/api/auth/login",
        json={"username": "doctor@mediexplain.ai", "password": "doctor123", "role": "doctor"},
    ).json()["token"]

    # Patient forbidden
    assert client.get("/api/doctor/metrics", headers={"Authorization": f"Bearer {pt_tok}"}).status_code == 403
    assert client.post("/api/doctor/run-benchmark", headers={"Authorization": f"Bearer {pt_tok}"}).status_code == 403

    # Doctor allowed
    m_res = client.get("/api/doctor/metrics", headers={"Authorization": f"Bearer {doc_tok}"})
    assert m_res.status_code == 200
    assert "total_runs" in m_res.json()

    b_res = client.post("/api/doctor/run-benchmark", headers={"Authorization": f"Bearer {doc_tok}"})
    assert b_res.status_code == 200
    assert b_res.json()["pass_rate_pct"] == 100.0
