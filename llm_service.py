from typing import Any, Dict, Tuple
from pydantic import BaseModel, Field
from google.genai import types
from gemini_client import generate_content_with_meta


LANGUAGE_MAP = {
    "kn": "Kannada (ಕನ್ನಡ)",
    "hi": "Hindi (हिन्दी)",
    "ta": "Tamil (தமிழ்)",
    "te": "Telugu (తెలుగు)",
}


class TranslatedLine(BaseModel):
    text_regional: str = Field(
        description="Simple, patient-friendly sentence in the target regional language."
    )
    source_sentence: str = Field(
        description="Exact verbatim English sentence or phrase from the source discharge summary supporting this statement."
    )


class MedicineItem(BaseModel):
    drug_name_regional: str = Field(
        description="Medicine name written clearly in the target regional script (with English name in parentheses if helpful for clarity)."
    )
    english_drug_name: str = Field(
        description="Exact English drug/medicine name as it appears in the discharge summary."
    )
    dose_regional: str = Field(
        description="Dose in the target regional language (e.g., '500 mg' or '1 ಮಾತ್ರೆ')."
    )
    english_dose: str = Field(
        description="Exact English numeric dose and unit from the discharge summary (e.g., '500 mg', '40 mg', '10 ml'). If no numeric dose is stated, use 'As directed'."
    )
    morning: str = Field(
        description="Morning dose/instruction in the target regional language, or '—' if not taken in the morning."
    )
    afternoon: str = Field(
        description="Afternoon dose/instruction in the target regional language, or '—' if not taken in the afternoon."
    )
    night: str = Field(
        description="Night dose/instruction in the target regional language, or '—' if not taken at night."
    )
    duration_regional: str = Field(
        description="How many days/duration and any food timing note in the target regional language (e.g., '5 ದಿನಗಳು (ಊಟದ ನಂತರ)')."
    )
    source_sentence: str = Field(
        description="Exact verbatim English line or sentence from the discharge summary where this medicine is prescribed."
    )


class ClinicalBrief(BaseModel):
    primary_diagnosis_en: str = Field(
        default="",
        description="Concise primary diagnosis/procedure in clinical English directly from the discharge summary.",
    )
    clinical_course_en: str = Field(
        default="",
        description="Concise 2-3 sentence English clinical synopsis of hospital course, interventions, and discharge status.",
    )
    allergies_en: list[str] = Field(
        default_factory=list,
        description="List of documented allergies in English, or empty list if none/NKDA.",
    )
    follow_up_plan_en: str = Field(
        default="",
        description="Documented follow-up or post-discharge monitoring instructions in English, or 'Not explicitly specified in report'.",
    )
    counseling_checklist: list[str] = Field(
        default_factory=list,
        description="2 to 4 concise clinical verification points in English for the physician to confirm with the patient before discharge.",
    )


class DischargeExplanation(BaseModel):
    summary_lines: list[TranslatedLine] = Field(
        description="2 to 4 simple, reassuring sentences in the target language explaining the diagnosis, procedure/treatment done, and recovery advice."
    )
    recovery_tips_regional: list[TranslatedLine] = Field(
        default_factory=list,
        description="2 to 3 practical, patient-friendly home care / recovery tips in the target regional language grounded in the report."
    )
    allergies_regional: list[str] = Field(
        default_factory=list,
        description="List of patient allergies translated into the target language if an 'Allergic To' or 'Allergies' section exists in the report; otherwise empty list."
    )
    medicine_timetable: list[MedicineItem] = Field(
        default_factory=list,
        description="Structured list of all discharge medications from the report."
    )
    danger_signs: list[TranslatedLine] = Field(
        default_factory=list,
        description="Bulleted list of urgent warning signs / red flags from the report in the target language."
    )
    clinical_brief: ClinicalBrief = Field(
        default_factory=ClinicalBrief,
        description="Structured clinical English brief for the reviewing physician.",
    )


def explain_discharge_summary_with_meta(
    english_text: str, language_code: str
) -> Tuple[DischargeExplanation, Dict[str, Any]]:
    """
    Call Gemini with Pydantic structured JSON output and return both the
    DischargeExplanation and execution telemetry (model, latency_ms, token counts).
    """
    if language_code not in LANGUAGE_MAP:
        raise ValueError(f"Unsupported language code: {language_code}")

    target_language = LANGUAGE_MAP[language_code]

    system_instruction = (
        "You are MediExplain AI, a clinical communication assistant helping patients understand "
        "their hospital discharge summary in simple, warm, everyday regional language.\n"
        "STRICT SAFETY RULES:\n"
        "1. NEVER invent, guess, or add any medicine, dosage, allergy, diagnosis, or instruction "
        "that is NOT explicitly present in the provided English discharge summary.\n"
        "2. For every item in `summary_lines`, `recovery_tips_regional`, `medicine_timetable`, and `danger_signs`, "
        "provide the exact verbatim `source_sentence` copied from the English input.\n"
        "3. For `english_drug_name`, copy the exact English drug name from the report so automated "
        "safety verification can match it.\n"
        "4. For `english_dose`, copy the exact numeric dose and unit (e.g., '500 mg', '40 mg', '5 ml', '1 tablet'). "
        "If a medicine has no numeric dose in the report (e.g., 'Oral rehydration salts' or 'Ferrous sulfate once daily'), "
        "set `english_dose` to 'As directed'.\n"
        "5. Keep `summary_lines` to 2-4 clear, reassuring sentences in plain, non-jargon language.\n"
        "6. Populate `recovery_tips_regional` with 2-3 practical home-care instructions strictly grounded in the report.\n"
        "7. Only populate `allergies_regional` and `clinical_brief.allergies_en` if allergies are explicitly mentioned (and not 'None' or 'NKDA').\n"
        "8. Populate `clinical_brief` in concise, accurate clinical English for the reviewing physician."
    )

    user_prompt = (
        f"Target Language: {target_language}\n\n"
        f"English Discharge Summary:\n\"\"\"\n{english_text}\n\"\"\"\n\n"
        "Generate the structured JSON explanation in the target language."
    )

    call_result = generate_content_with_meta(
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=DischargeExplanation,
            temperature=0.1,
            thinking_config=types.ThinkingConfig(thinking_budget=0),
        ),
    )
    response = call_result.response
    usage = getattr(response, "usage_metadata", None)
    telemetry = {
        "model_used": call_result.model_used,
        "latency_ms": call_result.latency_ms,
        "attempts": call_result.attempts,
        "input_tokens": int(getattr(usage, "prompt_token_count", 0) or 0),
        "output_tokens": int(getattr(usage, "candidates_token_count", 0) or 0),
        "total_tokens": int(getattr(usage, "total_token_count", 0) or 0),
    }

    if isinstance(response.parsed, DischargeExplanation):
        return response.parsed, telemetry

    raw_text = response.text
    if not raw_text:
        raise ValueError("Gemini returned an empty response.")

    return DischargeExplanation.model_validate_json(raw_text), telemetry


def explain_discharge_summary(english_text: str, language_code: str) -> DischargeExplanation:
    """
    Call Gemini with Pydantic structured JSON output to translate and simplify
    a discharge summary into the requested Indian regional language.
    """
    explanation, _ = explain_discharge_summary_with_meta(english_text, language_code)
    return explanation
