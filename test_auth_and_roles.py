from fastapi.testclient import TestClient

from llm_service import ClinicalBrief, DischargeExplanation, MedicineItem, TranslatedLine
from main import _build_patient_explanation, app


client = TestClient(app)


def test_login_patient_and_doctor_and_role_mismatch():
    # Wrong role for patient credentials
    bad = client.post(
        "/api/auth/login",
        json={"username": "patient@mediexplain.ai", "password": "patient123", "role": "doctor"},
    )
    assert bad.status_code == 401

    # Valid patient login
    pt_res = client.post(
        "/api/auth/login",
        json={"username": "patient@mediexplain.ai", "password": "patient123", "role": "patient"},
    )
    assert pt_res.status_code == 200
    pt_data = pt_res.json()
    assert pt_data["user"]["role"] == "patient"
    pt_token = pt_data["token"]

    # Valid doctor login
    doc_res = client.post(
        "/api/auth/login",
        json={"username": "doctor@mediexplain.ai", "password": "doctor123", "role": "doctor"},
    )
    assert doc_res.status_code == 200
    doc_data = doc_res.json()
    assert doc_data["user"]["role"] == "doctor"
    doc_token = doc_data["token"]

    # Patient forbidden from doctor sign-off
    signoff_pt = client.post(
        "/api/doctor/signoff",
        json={"status": "approved", "notes": "test"},
        headers={"Authorization": f"Bearer {pt_token}"},
    )
    assert signoff_pt.status_code == 403

    # Doctor allowed on sign-off
    signoff_doc = client.post(
        "/api/doctor/signoff",
        json={"status": "approved", "notes": "Reviewed and approved"},
        headers={"Authorization": f"Bearer {doc_token}"},
    )
    assert signoff_doc.status_code == 200
    assert signoff_doc.json()["status"] == "approved"


def test_unauthenticated_explain_rejected():
    res = client.post("/api/explain", data={"text_input": "Sample", "language": "kn"})
    assert res.status_code == 401


def test_patient_payload_omits_clinical_internals():
    exp = DischargeExplanation(
        summary_lines=[
            TranslatedLine(text_regional="ಸರಳ ಸಾರಾಂಶ", source_sentence="Diagnosis: Acute Appendicitis")
        ],
        recovery_tips_regional=[
            TranslatedLine(text_regional="ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ", source_sentence="Rest well")
        ],
        allergies_regional=["Sulfa"],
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
                source_sentence="Tab. Paracetamol 500 mg",
            )
        ],
        danger_signs=[
            TranslatedLine(text_regional="ತೀವ್ರ ಜ್ವರ", source_sentence="High fever")
        ],
        clinical_brief=ClinicalBrief(
            primary_diagnosis_en="Acute Appendicitis",
            clinical_course_en="Uncomplicated recovery.",
        ),
    )
    verification = {
        "all_verified": True,
        "overall_score": 100.0,
        "flagged_items": [],
        "item_results": [{"verified": True, "drug_score": 100.0}],
    }
    payload = _build_patient_explanation(exp, verification)
    assert "clinical_brief" not in payload
    assert "source_sentence" not in payload["summary_lines"][0]
    assert "source_sentence" not in payload["medicine_timetable"][0]
    assert payload["medicine_timetable"][0]["verified"] is True
    assert payload["safety_summary"]["all_verified"] is True
