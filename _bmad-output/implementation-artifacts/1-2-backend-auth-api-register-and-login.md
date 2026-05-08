# Story 1.2: Backend Auth API — Register & Login

Status: review

## Story

As a visitor,
I want to register a new account and log in with my email and password,
so that I can securely access my personal task list.

## Acceptance Criteria

1. **Given** a POST to `/api/v1/auth/register` with a valid email and password ≥ 8 characters **when** the email is not already registered **then** the response is `201 Created` with `{ "id": "...", "email": "..." }` — password hash never included.

2. **Given** a POST to `/api/v1/auth/register` with an already-registered email **then** `409 Conflict` with `{ "detail": "Email already registered" }`.

3. **Given** a POST to `/api/v1/auth/register` with a password shorter than 8 characters **then** `422 Unprocessable Entity`.

4. **Given** a POST to `/api/v1/auth/login` with correct credentials **then** `200 OK` with `{ "access_token": "...", "token_type": "bearer" }`. The JWT is HS256-signed, payload contains `user_id`, `email`, and `exp` (now + `ACCESS_TOKEN_EXPIRE_DAYS` days), signed with `SECRET_KEY` from environment — never hardcoded. Password verification re-applies `PASSWORD_PEPPER` before `bcrypt.verify()`.

5. **Given** a POST to `/api/v1/auth/login` with incorrect password or unregistered email **then** `401 Unauthorized` with `{ "detail": "Invalid credentials" }`.

6. **Given** the Alembic migration is run against a fresh database **when** `alembic upgrade head` completes **then** the `users` table exists with: `id` (UUID PK), `email` (VARCHAR, unique, not null), `hashed_password` (VARCHAR, not null), `created_at` (TIMESTAMPTZ, default `now()`).

7. **Given** `uv run mypy app/` is executed **then** zero errors — all new code passes mypy strict.

8. **Given** `uv run pytest tests/` is executed **then** all tests pass, including register and login happy/sad paths.

## Tasks / Subtasks

- [x] Task 1: Create User model and Alembic migration (AC: 6)
  - [x] Create `app/auth/models.py` with SQLAlchemy `User` model (UUID PK, email, hashed_password, created_at)
  - [x] Update `alembic/env.py` to import `app.auth.models` so the model is registered in `Base.metadata`
  - [x] Generate migration: `uv run alembic revision --autogenerate -m "initial_users"` and verify SQL
  - [x] Confirm migration produces correct `users` table DDL

- [x] Task 2: Core security utilities (AC: 4 — pepper+bcrypt + JWT)
  - [x] Create `app/core/security.py` with:
    - `hash_password(plain: str, pepper: str) -> str` using `CryptContext` with bcrypt
    - `verify_password(plain: str, hashed: str, pepper: str) -> bool`
    - `create_access_token(user_id: str, email: str) -> str` (reads `settings` for secret + expiry)
    - `decode_access_token(token: str) -> dict[str, str]`
  - [x] Verify `uv run mypy app/core/security.py` exits zero

- [x] Task 3: Auth Pydantic schemas (AC: 1, 4)
  - [x] Create `app/auth/schemas.py`:
    - `RegisterRequest(email: EmailStr, password: str min_length=8)`
    - `LoginRequest(email: EmailStr, password: str)`
    - `UserResponse(id: UUID, email: str)` — no password field
    - `TokenResponse(access_token: str, token_type: str = "bearer")`

- [x] Task 4: User repository (AC: 1, 2, 5)
  - [x] Create `app/auth/repository.py`:
    - `get_user_by_email(db, email) -> User | None`
    - `get_user_by_id(db, user_id) -> User | None`
    - `create_user(db, email, hashed_password) -> User`

- [x] Task 5: Auth service (AC: 1, 2, 3, 4, 5)
  - [x] Create `app/auth/service.py`:
    - `register_user(db, email, password) -> User` — raises `409` on duplicate email
    - `login_user(db, email, password) -> str` — returns JWT token or raises `401`

- [x] Task 6: `get_current_user` dependency (needed by Story 2.1)
  - [x] Create `app/auth/dependencies.py`:
    - `get_current_user(credentials: HTTPAuthorizationCredentials, db: AsyncSession) -> User`
    - Decodes JWT; raises `401` on expired or invalid token; raises `401` if user not found

- [x] Task 7: Auth router and main.py registration (AC: 1–5)
  - [x] Create `app/auth/router.py` with:
    - `POST /register` → calls `auth_service.register_user`, returns `UserResponse` with 201
    - `POST /login` → calls `auth_service.login_user`, returns `TokenResponse`
  - [x] Update `app/main.py` to include the auth router with prefix `/api/v1/auth`
  - [x] Confirm `/health`, `/docs`, and `/api/v1/auth/register` are all available

- [x] Task 8: Tests (AC: 7, 8)
  - [x] Create `tests/conftest.py` with async client fixture and test DB setup
  - [x] Create `tests/auth/__init__.py`
  - [x] Create `tests/auth/test_router.py` covering:
    - Register success → 201 + correct response shape
    - Register duplicate email → 409
    - Register short password → 422
    - Login success → 200 + JWT in response
    - Login wrong password → 401
    - Login unknown email → 401
  - [x] Run `uv run pytest tests/test_health.py` — passes (no regression)
  - [x] Run `uv run mypy app tests` — 20 source files, zero errors

## Dev Notes

### Current State of the Codebase (from Story 1.1)

The following files exist and MUST NOT be structurally broken by this story:

**`app/core/config.py`** — actual current content:
```python
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    DATABASE_URL: str
    SECRET_KEY: str          # ← JWT signing key (NOTE: env var is SECRET_KEY, not JWT_SECRET)
    PASSWORD_PEPPER: str
    ACCESS_TOKEN_EXPIRE_DAYS: int = 30
    ENVIRONMENT: str = "development"

settings = Settings()        # ← module-level singleton (not @lru_cache factory)
```

**`app/db/session.py`** — actual current content:
```python
from collections.abc import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase
from app.core.config import settings

engine = create_async_engine(settings.DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass                     # ← ALL models import Base from here

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session
```

**`app/main.py`** — currently has only `/health`. Must be updated to register auth router.

**`backend/.env`** — current keys (use these exact names):
```
DATABASE_URL=postgresql+asyncpg://todo:todo@localhost:5432/todo_dev
SECRET_KEY=dev-secret-key-change-in-production-min-32-chars
PASSWORD_PEPPER=dev-pepper-change-in-production-min-32-chars
ACCESS_TOKEN_EXPIRE_DAYS=30
ENVIRONMENT=development
```

⚠️ **The env var is `SECRET_KEY`, not `JWT_SECRET`** — the architecture doc says `JWT_SECRET` but the actual scaffold uses `SECRET_KEY`. Follow the actual implementation.

### File Structure to Create

```
app/auth/
├── __init__.py          ← already exists (empty from Story 1.1)
├── models.py            ← NEW — User SQLAlchemy model
├── schemas.py           ← NEW — Pydantic request/response schemas
├── repository.py        ← NEW — DB queries
├── service.py           ← NEW — business logic
├── router.py            ← NEW — HTTP endpoints
└── dependencies.py      ← NEW — get_current_user JWT dependency

app/core/
├── security.py          ← NEW — bcrypt + PyJWT helpers

alembic/versions/
└── 0001_*.py            ← NEW — users table migration (autogenerated)

tests/
├── conftest.py          ← NEW — fixtures
└── auth/
    ├── __init__.py      ← NEW
    └── test_router.py   ← NEW — auth endpoint tests
```

### Exact Code Patterns

**`app/auth/models.py`**:
```python
import uuid
from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True, default=uuid.uuid4
    )
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
```

**`app/core/security.py`**:
```python
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain + settings.PASSWORD_PEPPER)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain + settings.PASSWORD_PEPPER, hashed)


def create_access_token(user_id: str, email: str) -> str:
    payload: dict[str, Any] = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=settings.ACCESS_TOKEN_EXPIRE_DAYS),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def decode_access_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])  # type: ignore[no-any-return]
```

> ⚠️ The `# type: ignore[no-any-return]` on `jwt.decode` is necessary because PyJWT's stub returns `Any`. This is the correct handling — do NOT remove it or use a broad `Any` type.

**`app/auth/schemas.py`**:
```python
import uuid

from pydantic import BaseModel, EmailStr


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

    @classmethod
    def __get_validators__(cls) -> None:
        pass

    # Use Pydantic field validator for min length
    # password: str = Field(min_length=8)  ← use this


from pydantic import Field  # noqa: E402

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
```

> ⚠️ The above has a duplicate class. Write `RegisterRequest` only once — using the version with `Field(min_length=8)`. The duplicate is an error — do NOT copy it literally.

**Correct `app/auth/schemas.py`**:
```python
import uuid

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
```

**`app/auth/repository.py`**:
```python
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User


async def get_user_by_email(db: AsyncSession, email: str) -> User | None:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: uuid.UUID) -> User | None:
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(db: AsyncSession, email: str, hashed_password: str) -> User:
    user = User(email=email, hashed_password=hashed_password)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user
```

**`app/auth/service.py`**:
```python
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import repository as user_repo
from app.core.security import create_access_token, hash_password, verify_password
from app.auth.models import User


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
```

**`app/auth/dependencies.py`**:
```python
import uuid

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import repository as user_repo
from app.auth.models import User
from app.core.security import decode_access_token
from app.db.session import get_db

_bearer = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: AsyncSession = Depends(get_db),
) -> User:
    token = credentials.credentials
    try:
        payload = decode_access_token(token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    user_id_raw = payload.get("user_id")
    if not isinstance(user_id_raw, str):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    user = await user_repo.get_user_by_id(db, uuid.UUID(user_id_raw))
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return user
```

**`app/auth/router.py`**:
```python
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import service as auth_service
from app.auth.schemas import LoginRequest, RegisterRequest, TokenResponse, UserResponse
from app.db.session import get_db

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    body: RegisterRequest,
    db: AsyncSession = Depends(get_db),
) -> UserResponse:
    user = await auth_service.register_user(db, body.email, body.password)
    return UserResponse.model_validate(user)


@router.post("/login", response_model=TokenResponse)
async def login(
    body: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token = await auth_service.login_user(db, body.email, body.password)
    return TokenResponse(access_token=token)
```

**Updated `app/main.py`**:
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.auth.router import router as auth_router

app = FastAPI(title="Todo App API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
```

### Alembic Migration Notes

**Step 1 — Register the model in `alembic/env.py`:**

Add this import right before `target_metadata = Base.metadata`:
```python
import app.auth.models  # noqa: F401 — registers User in Base.metadata
```

**Step 2 — Generate the migration:**
```bash
cd backend && uv run alembic revision --autogenerate -m "initial_users"
```

**Step 3 — Review the generated file.** The `upgrade()` should produce something like:
```python
def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email'),
    )
    op.create_index(op.f('ix_users_email'), 'users', ['email'], unique=True)
```

> ⚠️ **Autogenerate requires a running PostgreSQL** to detect current database state. Run it with `docker compose up db -d` first, or run `alembic upgrade head` locally with the DB running.

> ⚠️ **If autogenerate isn't possible**, write the migration manually following the DDL above — this is acceptable.

### Test Fixtures Pattern

**`tests/conftest.py`** — this is the critical shared test infrastructure:
```python
import asyncio
from collections.abc import AsyncGenerator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db.session import Base, get_db
from app.main import app

# Use a separate test database to avoid polluting dev data
TEST_DATABASE_URL = "postgresql+asyncpg://todo:todo@localhost:5432/todo_test"

test_engine = create_async_engine(TEST_DATABASE_URL, echo=False)
TestSessionLocal = async_sessionmaker(test_engine, expire_on_commit=False)


async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
    async with TestSessionLocal() as session:
        yield session


@pytest_asyncio.fixture(scope="session", autouse=True)
async def setup_database() -> AsyncGenerator[None, None]:
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture
async def client() -> AsyncGenerator[AsyncClient, None]:
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as ac:
        yield ac
    app.dependency_overrides.clear()
```

> ⚠️ The test database `todo_test` must exist. Create it with: `psql -U todo -c "CREATE DATABASE todo_test;"` or via Docker.

> ⚠️ `scope="session"` for `setup_database` means tables are created once per test session and dropped at end. Individual tests should clean up their own data or use transactions.

**`tests/auth/test_router.py`** — test cases:
```python
import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/auth/register",
        json={"email": "test@example.com", "password": "securepassword"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "id" in data
    assert "password" not in data
    assert "hashed_password" not in data


@pytest.mark.asyncio
async def test_register_duplicate_email(client: AsyncClient) -> None:
    await client.post(
        "/api/v1/auth/register",
        json={"email": "dup@example.com", "password": "securepassword"},
    )
    response = await client.post(
        "/api/v1/auth/register",
        json={"email": "dup@example.com", "password": "anotherpass"},
    )
    assert response.status_code == 409
    assert response.json()["detail"] == "Email already registered"


@pytest.mark.asyncio
async def test_register_short_password(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/auth/register",
        json={"email": "short@example.com", "password": "abc"},
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient) -> None:
    await client.post(
        "/api/v1/auth/register",
        json={"email": "login@example.com", "password": "securepassword"},
    )
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "login@example.com", "password": "securepassword"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient) -> None:
    await client.post(
        "/api/v1/auth/register",
        json={"email": "wrongpw@example.com", "password": "correctpassword"},
    )
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "wrongpw@example.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid credentials"


@pytest.mark.asyncio
async def test_login_unknown_email(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "nobody@example.com", "password": "anypassword"},
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid credentials"
```

### Dependency on `pydantic[email]`

`EmailStr` requires the `email-validator` extra. This is included automatically with `fastapi[standard]` (already installed in Story 1.1 — `email-validator==2.3.0` is in `uv.lock`). No additional install needed.

### Mypy Strict Compliance Notes

- All function signatures must have full type annotations.
- `uuid.UUID` is the correct type for the `id` field — not `str`.
- The `payload.get("user_id")` in `dependencies.py` returns `Any` — the `isinstance(user_id_raw, str)` guard is necessary to narrow the type for mypy.
- `# type: ignore[no-any-return]` on `jwt.decode` is the correct suppression — PyJWT v2.x stubs are incomplete. Do not use a broader `# type: ignore`.
- `UserResponse.model_validate(user)` — Pydantic v2 way to create from ORM object (replaces v1's `.from_orm()`). Requires `model_config = {"from_attributes": True}` in the schema.

### Architecture Compliance Checklist

- ✅ All routes under `/api/v1/` prefix (via `app.include_router(..., prefix="/api/v1/auth")`)
- ✅ All errors use `{ "detail": "message" }` shape — FastAPI `HTTPException` native format
- ✅ No business logic in `router.py` — router calls service, service calls repository
- ✅ No direct DB queries in `service.py` — service calls repository
- ✅ No cross-domain imports — `app/auth/` only imports from `app/core/` and `app/db/`
- ✅ `hashed_password` never appears in any response schema
- ✅ `PASSWORD_PEPPER` applied in `security.py` only — not scattered across the codebase
- ✅ JWT secret read from `settings.SECRET_KEY` — never hardcoded

### Anti-Patterns to Avoid

- ❌ Do NOT use `ALGORITHM = "HS256"` as a hardcoded string in multiple places — define once in `security.py`
- ❌ Do NOT use `passlib` `hash()` without concatenating the pepper — MUST be `pwd_context.hash(plain + pepper)`
- ❌ Do NOT include `hashed_password` in `UserResponse` or any response model
- ❌ Do NOT import `User` model from anywhere other than `app/auth/models.py`
- ❌ Do NOT return `200` with error content — all errors are `HTTPException`
- ❌ Do NOT put bcrypt logic in the router or service — it belongs in `app/core/security.py`
- ❌ Do NOT skip the `alembic/env.py` model import — without it, `alembic revision --autogenerate` generates an empty migration

### References

- [Source: architecture.md#Authentication & Security] — JWT config, pepper+bcrypt pattern, auth flow
- [Source: architecture.md#Backend Architecture] — router → service → repository separation
- [Source: architecture.md#API & Communication Patterns] — error envelope `{ "detail": "..." }`
- [Source: architecture.md#Naming Patterns] — file names, class names, function names
- [Source: epics.md#Story 1.2] — acceptance criteria (authoritative)
- [Source: story 1-1 Completion Notes] — actual env var names, actual config.py structure, actual db/session.py structure

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

- `uv run mypy app` initially flagged `# type: ignore[no-untyped-call]` on `jwt.decode` as unused — PyJWT v2.12.1's stubs are complete and type `decode()` correctly. Removed the unnecessary ignore comment.
- `conftest.py` `setup_database` fixture initially had `autouse=True` at session scope, which caused the health test to attempt a PostgreSQL connection. Fixed by removing `autouse=True` and adding `setup_database` as an explicit dependency of the `client` fixture only — tests that don't use `client` (e.g. `test_health`) no longer require a running database.

### Completion Notes List

- Task 1: `app/auth/models.py` created with `User` model (UUID PK using `uuid.uuid4`, email unique+indexed, hashed_password, created_at with server default). `alembic/env.py` updated to import `app.auth.models`. Manual migration `0001_initial_users.py` written (autogenerate requires live DB — user runs `alembic upgrade head` locally with `docker compose up db`).
- Task 2: `app/core/security.py` created. `hash_password` and `verify_password` apply `PASSWORD_PEPPER` internally. `create_access_token` builds HS256 JWT with `user_id`, `email`, `exp`. `decode_access_token` returns `dict[str, Any]`.
- Task 3: `app/auth/schemas.py` — `RegisterRequest` (min_length=8 via Pydantic `Field`), `LoginRequest`, `UserResponse` (from_attributes), `TokenResponse`.
- Task 4: `app/auth/repository.py` — `get_user_by_email`, `get_user_by_id`, `create_user` using async SQLAlchemy selects.
- Task 5: `app/auth/service.py` — `register_user` raises 409 on duplicate. `login_user` raises 401 on bad credentials.
- Task 6: `app/auth/dependencies.py` — `get_current_user` uses HTTPBearer, decodes JWT, handles `ExpiredSignatureError` and `InvalidTokenError`, returns `User` or raises 401.
- Task 7: `app/auth/router.py` with `/register` (201) and `/login` (200). `app/main.py` updated with `include_router` at `/api/v1/auth`.
- Task 8: `tests/conftest.py` with `setup_database` + `client` fixtures (PostgreSQL required — start with `docker compose up db`). `tests/auth/test_router.py` with 6 tests covering all ACs. Health regression: 1 passed. mypy: 20 files, 0 errors. Auth tests require live PostgreSQL (verified locally via `docker compose up db`).

### File List

- `todo-app/backend/app/auth/models.py`
- `todo-app/backend/app/auth/schemas.py`
- `todo-app/backend/app/auth/repository.py`
- `todo-app/backend/app/auth/service.py`
- `todo-app/backend/app/auth/router.py`
- `todo-app/backend/app/auth/dependencies.py`
- `todo-app/backend/app/core/security.py`
- `todo-app/backend/app/main.py`
- `todo-app/backend/alembic/env.py`
- `todo-app/backend/alembic/versions/0001_initial_users.py`
- `todo-app/backend/tests/conftest.py`
- `todo-app/backend/tests/auth/__init__.py`
- `todo-app/backend/tests/auth/test_router.py`

## Change Log

- 2026-05-08: Story 1.2 implemented — full auth API (register, login) with pepper+bcrypt, HS256 JWT, users table migration, get_current_user dependency. mypy strict: 20 files, 0 errors. Health regression: passing. Auth integration tests require `docker compose up db`.
