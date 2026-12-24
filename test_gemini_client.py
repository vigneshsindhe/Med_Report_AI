import gemini_client
from google.genai import types


class FakeModels:
    def __init__(self, response=None, error=None):
        self.response = response
        self.error = error
        self.calls = []

    def generate_content(self, **kwargs):
        self.calls.append(kwargs)
        if self.error:
            raise self.error
        return self.response


class FakeClient:
    def __init__(self, models):
        self.models = models


class FakeResponse:
    pass


def test_opencode_is_used_after_gemini_failure(monkeypatch):
    primary = FakeClient(FakeModels(error=RuntimeError("Gemini unavailable")))
    fallback_response = FakeResponse()
    fallback = FakeClient(FakeModels(response=fallback_response))
    client_options = {}

    monkeypatch.setenv("GEMINI_API_KEY", "primary-key")
    monkeypatch.setenv("OPENCODE_API_KEY", "opencode-key")
    monkeypatch.delenv("OPENCODE_MODEL", raising=False)
    monkeypatch.setattr(gemini_client, "get_genai_client", lambda: primary)

    def create_client(**kwargs):
        client_options.update(kwargs)
        return fallback

    monkeypatch.setattr(gemini_client.genai, "Client", create_client)

    result = gemini_client.generate_content_with_meta(
        contents="test prompt",
        config=types.GenerateContentConfig(),
        models=("gemini-test",),
    )

    assert result.response is fallback_response
    assert result.model_used == "opencode/gemini-3.8-flash"
    assert result.attempts == 2
    assert client_options["api_key"] == "opencode-key"
    assert client_options["http_options"].base_url == gemini_client.OPENCODE_BASE_URL
    assert client_options["http_options"].headers["Authorization"] == "Bearer opencode-key"


def test_opencode_works_when_gemini_key_is_missing(monkeypatch):
    fallback_response = FakeResponse()
    fallback = FakeClient(FakeModels(response=fallback_response))

    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.setenv("OPENCODE_API_KEY", "opencode-key")

    def create_client(*, api_key, http_options):
        assert api_key == "opencode-key"
        assert http_options.base_url == gemini_client.OPENCODE_BASE_URL
        return fallback

    monkeypatch.setattr(gemini_client.genai, "Client", create_client)

    result = gemini_client.generate_content_with_meta(
        contents="test prompt",
        config=types.GenerateContentConfig(),
        models=("gemini-test",),
    )

    assert result.response is fallback_response
    assert result.model_used == "opencode/gemini-3.8-flash"
    assert result.attempts == 1


def test_gemini_error_is_preserved_when_opencode_is_not_configured(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("OPENCODE_API_KEY", raising=False)

    try:
        gemini_client.generate_content_with_meta(
            contents="test prompt",
            config=types.GenerateContentConfig(),
        )
    except ValueError as exc:
        assert "GEMINI_API_KEY is not set" in str(exc)
    else:
        raise AssertionError("Expected missing Gemini key to raise ValueError")
