from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from passlib.context import CryptContext

from app.core.config import settings

_ALGORITHM = "HS256"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain + settings.PASSWORD_PEPPER)


def verify_password(plain: str, hashed: str) -> bool:
    return bool(pwd_context.verify(plain + settings.PASSWORD_PEPPER, hashed))


def create_access_token(user_id: str, email: str) -> str:
    payload: dict[str, Any] = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=settings.ACCESS_TOKEN_EXPIRE_DAYS),
    }
    return str(jwt.encode(payload, settings.SECRET_KEY, algorithm=_ALGORITHM))


def decode_access_token(token: str) -> dict[str, Any]:
    result: dict[str, Any] = jwt.decode(
        token, settings.SECRET_KEY, algorithms=[_ALGORITHM]
    )
    return result
