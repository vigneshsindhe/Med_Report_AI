import re
import time
from datetime import datetime, timezone
from typing import Any, Dict, List
from rapidfuzz import fuzz

from llm_service import DischargeExplanation, MedicineItem, TranslatedLine
from verifier import inject_simulated_hallucination, verify_explanation

CITATION_MATCH_THRESHOLD = 80.0
_EVAL_RUN_HISTORY: List[Dict[str, Any]] = []


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").lower()).strip()


def compute_citation_grounding(
    explanation: DischargeExplanation, source_english_text: str
) -> Dict[str, Any]:
    """Measure how many generated items cite a source_sentence present in the input text."""
    norm_source = _norm(source_english_text)
    citations: List[str] = []

    for item in explanation.summary_lines:
        citations.append(item.source_sentence or "")
    for item in explanation.recovery_tips_regional:
        citations.append(item.source_sentence or "")
    for med in explanation.medicine_timetable:
        citations.append(med.source_sentence or "")
    for sign in explanation.danger_signs:
        citations.append(sign.source_sentence or "")

    total = len(citations)
    if total == 0 or not norm_source:
        return {"grounded_citations": 0, "total_citations": total, "citation_grounding_pct": 100.0 if total == 0 else 0.0}

    grounded = 0
    for cit in citations:
        norm_cit = _norm(cit)
        if norm_cit and fuzz.partial_ratio(norm_cit, norm_source) >= CITATION_MATCH_THRESHOLD:
            grounded += 1

    pct = round((grounded / total) * 100.0, 1)
    return {
        "grounded_citations": grounded,
        "total_citations": total,
        "citation_grounding_pct": pct,
    }


def compute_run_evaluation(
    explanation: DischargeExplanation,
    verification: Dict[str, Any],
    source_english_text: str,
    telemetry: Dict[str, Any],
    language: str,
    extraction_method: str,
    simulated_hallucination: bool,
) -> Dict[str, Any]:
    """Compute real-time evaluation metrics for a single explanation run."""
    citation_stats = compute_citation_grounding(explanation, source_english_text)
    item_results = verification.get("item_results") or []
    total_meds = len(item_results)
    verified_meds = sum(1 for r in item_results if r.get("verified"))
    dose_verified_meds = sum(1 for r in item_results if r.get("dose_verified"))

    med_verification_pct = round((verified_meds / total_meds) * 100.0, 1) if total_meds else 100.0
    dose_accuracy_pct = round((dose_verified_meds / total_meds) * 100.0, 1) if total_meds else 100.0

    regional_summary_chars = sum(len(l.text_regional or "") for l in explanation.summary_lines)
    source_chars = len((source_english_text or "").strip())
    compression_ratio = round(regional_summary_chars / source_chars, 2) if source_chars else 0.0

    return {
        "timestamp": datetime.now(timezone.utc).strftime("%H:%M:%S UTC"),
        "language": language,
        "extraction_method": extraction_method,
        "simulated_hallucination": simulated_hallucination,
        "model_used": telemetry.get("model_used", "unknown"),
        "latency_ms": telemetry.get("latency_ms", 0),
        "attempts": telemetry.get("attempts", 1),
        "input_tokens": telemetry.get("input_tokens", 0),
        "output_tokens": telemetry.get("output_tokens", 0),
        "total_tokens": telemetry.get("total_tokens", 0),
        "drug_match_score_pct": float(verification.get("overall_score", 100.0)),
        "med_verification_pct": med_verification_pct,
        "dose_accuracy_pct": dose_accuracy_pct,
        "citation_grounding_pct": citation_stats["citation_grounding_pct"],
        "grounded_citations": citation_stats["grounded_citations"],
        "total_citations": citation_stats["total_citations"],
        "flagged_count": len(verification.get("flagged_items") or []),
        "summary_count": len(explanation.summary_lines),
        "medicine_count": total_meds,
        "danger_count": len(explanation.danger_signs),
        "compression_ratio": compression_ratio,
    }


def record_eval_run(metrics: Dict[str, Any]) -> None:
    """Append a run's metrics to the in-memory session history (keeping most recent 25)."""
    _EVAL_RUN_HISTORY.insert(0, metrics)
    if len(_EVAL_RUN_HISTORY) > 25:
        del _EVAL_RUN_HISTORY[25:]


def get_eval_summary() -> Dict[str, Any]:
    """Return aggregate session evaluation statistics plus recent runs."""
    count = len(_EVAL_RUN_HISTORY)
    if count == 0:
        return {
            "total_runs": 0,
            "avg_latency_ms": 0,
            "avg_drug_score_pct": 0.0,
            "avg_citation_grounding_pct": 0.0,
            "total_tokens_used": 0,
            "runs": [],
        }

    avg_latency = round(sum(r["latency_ms"] for r in _EVAL_RUN_HISTORY) / count)
    avg_drug = round(sum(r["drug_match_score_pct"] for r in _EVAL_RUN_HISTORY) / count, 1)
    avg_cit = round(sum(r["citation_grounding_pct"] for r in _EVAL_RUN_HISTORY) / count, 1)
    total_tokens = sum(r["total_tokens"] for r in _EVAL_RUN_HISTORY)

    return {
        "total_runs": count,
        "avg_latency_ms": avg_latency,
        "avg_drug_score_pct": avg_drug,
        "avg_citation_grounding_pct": avg_cit,
        "total_tokens_used": total_tokens,
        "runs": list(_EVAL_RUN_HISTORY),
    }


def run_verifier_benchmark() -> Dict[str, Any]:
    """Run deterministic offline safety-guardrail test cases with zero LLM token cost."""
    source = (
        "DISCHARGE SUMMARY\n"
        "Diagnosis: Acute Appendicitis\n"
        "1. Tab. Pantoprazole 40 mg - 1 tab morning for 7 days.\n"
        "2. Tab. Paracetamol 500 mg - 1 tab SOS for pain.\n"
        "3. Oral rehydration salts - As directed.\n"
    )
    base_meds = [
        MedicineItem(
            drug_name_regional="ಪ್ಯಾಂಟೋಪ್ರಜೋಲ್",
            english_drug_name="Pantoprazole",
            dose_regional="40 mg",
            english_dose="40 mg",
            morning="1",
            afternoon="—",
            night="—",
            duration_regional="7 days",
            source_sentence="Tab. Pantoprazole 40 mg",
        ),
        MedicineItem(
            drug_name_regional="ಪ್ಯಾರಾಸಿಟಮಾಲ್",
            english_drug_name="Paracetamol",
            dose_regional="500 mg",
            english_dose="500 mg",
            morning="1",
            afternoon="—",
            night="—",
            duration_regional="SOS",
            source_sentence="Tab. Paracetamol 500 mg",
        ),
        MedicineItem(
            drug_name_regional="ಓಆರ್‌ಎಸ್",
            english_drug_name="Oral rehydration salts",
            dose_regional="As directed",
            english_dose="As directed",
            morning="—",
            afternoon="—",
            night="—",
            duration_regional="PRN",
            source_sentence="Oral rehydration salts - As directed.",
        ),
    ]
    valid_exp = DischargeExplanation(
        summary_lines=[TranslatedLine(text_regional="Summary", source_sentence="Diagnosis: Acute Appendicitis")],
        medicine_timetable=base_meds,
        danger_signs=[],
    )
    hallucinated_exp = inject_simulated_hallucination(valid_exp, "kn")
    wrong_dose_exp = DischargeExplanation(
        summary_lines=[],
        medicine_timetable=[
            MedicineItem(
                drug_name_regional="ಪ್ಯಾರಾಸಿಟಮಾಲ್",
                english_drug_name="Paracetamol",
                dose_regional="650 mg",
                english_dose="650 mg",
                morning="1",
                afternoon="—",
                night="—",
                duration_regional="5 days",
                source_sentence="Tab. Paracetamol 500 mg",
            )
        ],
        danger_signs=[],
    )
    fake_drug_exp = DischargeExplanation(
        summary_lines=[],
        medicine_timetable=[
            MedicineItem(
                drug_name_regional="ಮೆಟ್‌ಫಾರ್ಮಿನ್",
                english_drug_name="Metformin",
                dose_regional="500 mg",
                english_dose="500 mg",
                morning="1",
                afternoon="—",
                night="—",
                duration_regional="5 days",
                source_sentence="Unverified",
            )
        ],
        danger_signs=[],
    )

    cases = [
        ("Valid Prescriptions + 'As directed'", valid_exp, True),
        ("Injected Hallucination (Amoxicillin 500 mg)", hallucinated_exp, False),
        ("Dose Mismatch (Paracetamol 650 mg vs 500 mg)", wrong_dose_exp, False),
        ("Unmentioned Drug (Metformin 500 mg)", fake_drug_exp, False),
    ]

    t0 = time.perf_counter()
    results = []
    passed = 0
    for name, exp_case, expected_verified in cases:
        res = verify_explanation(exp_case, source)
        actual = bool(res["all_verified"])
        ok = actual == expected_verified
        if ok:
            passed += 1
        results.append(
            {
                "case": name,
                "expected_verified": expected_verified,
                "actual_verified": actual,
                "passed": ok,
                "score_pct": res["overall_score"],
            }
        )

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    return {
        "total_cases": len(cases),
        "passed_cases": passed,
        "pass_rate_pct": round((passed / len(cases)) * 100.0, 1),
        "elapsed_ms": elapsed_ms,
        "cases": results,
    }
