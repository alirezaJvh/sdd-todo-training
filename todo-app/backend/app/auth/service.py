from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import repository as user_repo
from app.auth.models import User
from app.core.security import create_access_token, hash_password, verify_password


async def register_user(db: AsyncSession, email: str, password: str) -> User:
    existing = await user_repo.get_user_by_email(db, email)
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )
    hashed = hash_password(password)
    return await user_repo.create_user(db, email, hashed)


async def login_user(db: AsyncSession, email: str, password: str) -> str:
    user = await user_repo.get_user_by_email(db, email)
    if user is None or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    return create_access_token(str(user.id), user.email)
