import os
import time
from dataclasses import dataclass
from typing import Any, Sequence
from google import genai
from google.genai import errors, types

DEFAULT_MODEL_CANDIDATES: Sequence[str] = (
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
)
OPENCODE_BASE_URL = "https://opencode.ai/inference/google/v1beta"
OPENCODE_DEFAULT_MODEL = "gemini-3.8-flash"


@dataclass
class GeminiCallResult:
    response: types.GenerateContentResponse
    model_used: str
    latency_ms: int
    attempts: int


def get_genai_client() -> genai.Client:
    """Return an authenticated Google GenAI client from GEMINI_API_KEY."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        raise ValueError(
            "GEMINI_API_KEY is not set. Please set it in your environment or .env file."
        )
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=20000,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def get_opencode_client() -> genai.Client:
    """Return a Google GenAI-compatible client authenticated with OpenCode Console."""
    api_key = os.getenv("OPENCODE_API_KEY", "").strip()
    if not api_key or api_key == "your_opencode_api_key_here":
        raise ValueError("OPENCODE_API_KEY is not set.")
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            base_url=OPENCODE_BASE_URL,
            headers={"Authorization": f"Bearer {api_key}"},
            timeout=20000,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def _config_for_model(
    config: types.GenerateContentConfig, model_name: str
) -> types.GenerateContentConfig:
    """Strip thinking_config for lite models that reject thinking_budget."""
    if "lite" in model_name and getattr(config, "thinking_config", None) is not None:
        return config.model_copy(update={"thinking_config": None})
    return config


def generate_content_with_meta(
    contents: Any,
    config: types.GenerateContentConfig,
    models: Sequence[str] = DEFAULT_MODEL_CANDIDATES,
) -> GeminiCallResult:
    """Try Gemini models, then OpenCode Console, returning response and call metadata."""
    last_exc: Exception | None = None
    attempts = 0

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        last_exc = ValueError(
            "GEMINI_API_KEY is not set. Please set it in your environment or .env file."
        )
    else:
        client = get_genai_client()
        for idx, model_name in enumerate(models):
            attempts += 1
            effective_config = _config_for_model(config, model_name)
            t0 = time.perf_counter()
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=contents,
                    config=effective_config,
                )
                latency_ms = round((time.perf_counter() - t0) * 1000)
                return GeminiCallResult(
                    response=response,
                    model_used=model_name,
                    latency_ms=latency_ms,
                    attempts=attempts,
                )
            except errors.APIError as exc:
                last_exc = exc
                if exc.code in {400, 404, 429, 500, 503, 504}:
                    if idx == 0:
                        time.sleep(0.5)
                    continue
                if exc.code in {401, 403}:
                    break
                raise
            except Exception as exc:
                last_exc = exc

    opencode_api_key = os.getenv("OPENCODE_API_KEY", "").strip()
    if not opencode_api_key or opencode_api_key == "your_opencode_api_key_here":
        if last_exc is not None:
            raise last_exc
        raise RuntimeError("No Gemini model candidates configured.")

    model_name = os.getenv("OPENCODE_MODEL", OPENCODE_DEFAULT_MODEL).strip()
    if not model_name:
        model_name = OPENCODE_DEFAULT_MODEL

    attempts += 1
    t0 = time.perf_counter()
    try:
        response = get_opencode_client().models.generate_content(
            model=model_name,
            contents=contents,
            config=_config_for_model(config, model_name),
        )
    except Exception as fallback_exc:
        if last_exc is not None:
            raise RuntimeError(
                f"Gemini failed ({last_exc}); OpenCode fallback failed ({fallback_exc})."
            ) from fallback_exc
        raise

    return GeminiCallResult(
        response=response,
        model_used=f"opencode/{model_name}",
        latency_ms=round((time.perf_counter() - t0) * 1000),
        attempts=attempts,
    )


def generate_content_with_fallback(
    contents: Any,
    config: types.GenerateContentConfig,
    models: Sequence[str] = DEFAULT_MODEL_CANDIDATES,
) -> types.GenerateContentResponse:
    """Call Gemini, using OpenCode Console as an optional provider fallback."""
    return generate_content_with_meta(contents=contents, config=config, models=models).response
