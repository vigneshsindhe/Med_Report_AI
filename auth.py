import secrets
from typing import Dict, Literal, Optional
from pydantic import BaseModel

UserRole = Literal["patient", "doctor"]


class UserAccount(BaseModel):
    username: str
    role: UserRole
    full_name: str
    subtitle: str
    department_or_id: str


class LoginRequest(BaseModel):
    username: str
    password: str
    role: Optional[UserRole] = None


# Demo accounts for the Patient & Doctor portals
DEMO_USERS: Dict[str, Dict[str, str]] = {
    "patient@mediexplain.ai": {
        "password": "patient123",
        "role": "patient",
        "full_name": "Ramesh Kumar",
        "subtitle": "Patient ID: PAT-2026-4812",
        "department_or_id": "Age 48 • General Surgery Follow-up",
    },
    "doctor@mediexplain.ai": {
        "password": "doctor123",
        "role": "doctor",
        "full_name": "Dr. Ananya Rao, MD",
        "subtitle": "Clinician ID: DOC-1042",
        "department_or_id": "Dept. of General Surgery & Clinical QA",
    },
}

# In-memory session store mapping bearer token -> UserAccount
_ACTIVE_SESSIONS: Dict[str, UserAccount] = {}


def authenticate_user(
    username: str, password: str, expected_role: Optional[UserRole] = None
) -> Optional[UserAccount]:
    """Validate credentials against demo accounts and optional expected portal role."""
    clean_user = (username or "").strip().lower()
    record = DEMO_USERS.get(clean_user)
    if not record or record["password"] != password:
        return None
    if expected_role and record["role"] != expected_role:
        return None

    return UserAccount(
        username=clean_user,
        role=record["role"],  # type: ignore[arg-type]
        full_name=record["full_name"],
        subtitle=record["subtitle"],
        department_or_id=record["department_or_id"],
    )


def create_session(user: UserAccount) -> str:
    """Create a session token for an authenticated user."""
    token = secrets.token_urlsafe(32)
    _ACTIVE_SESSIONS[token] = user
    return token


def get_session_user(token: Optional[str]) -> Optional[UserAccount]:
    """Retrieve the authenticated UserAccount for a bearer token, if valid."""
    if not token:
        return None
    return _ACTIVE_SESSIONS.get(token)


def revoke_session(token: Optional[str]) -> None:
    """Remove a session token on logout."""
    if token:
        _ACTIVE_SESSIONS.pop(token, None)
