import pytest
from httpx import AsyncClient


# ── CREATE ────────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_create_task_success(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    response = await client.post(
        "/api/v1/tasks/",
        json={"description": "Buy milk"},
        headers=auth_headers,
    )
    assert response.status_code == 201
    data = response.json()
    assert data["description"] == "Buy milk"
    assert data["is_completed"] is False
    assert "id" in data
    assert "created_at" in data


@pytest.mark.asyncio
async def test_create_task_blank_description(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    response = await client.post(
        "/api/v1/tasks/",
        json={"description": "   "},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_create_task_empty_description(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    response = await client.post(
        "/api/v1/tasks/",
        json={"description": ""},
        headers=auth_headers,
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_create_task_requires_auth(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/tasks/",
        json={"description": "No auth"},
    )
    assert response.status_code == 401


# ── LIST ──────────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_list_tasks_returns_only_own(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    await client.post(
        "/api/v1/tasks/",
        json={"description": "My task A"},
        headers=auth_headers,
    )
    await client.post(
        "/api/v1/tasks/",
        json={"description": "My task B"},
        headers=auth_headers,
    )
    response = await client.get("/api/v1/tasks/", headers=auth_headers)
    assert response.status_code == 200
    tasks = response.json()
    descriptions = [t["description"] for t in tasks]
    assert "My task A" in descriptions
    assert "My task B" in descriptions


@pytest.mark.asyncio
async def test_list_tasks_user_isolation(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    """Tasks created by user A must not appear in user B's list."""
    import uuid as _uuid

    email_b = f"user_b_{_uuid.uuid4().hex[:8]}@example.com"
    await client.post(
        "/api/v1/auth/register",
        json={"email": email_b, "password": "securepassword"},
    )
    resp_b = await client.post(
        "/api/v1/auth/login",
        json={"email": email_b, "password": "securepassword"},
    )
    headers_b = {"Authorization": f"Bearer {resp_b.json()['access_token']}"}

    # User A creates a task with a unique description
    unique_desc = f"user_a_task_{_uuid.uuid4().hex}"
    await client.post(
        "/api/v1/tasks/",
        json={"description": unique_desc},
        headers=auth_headers,
    )

    # User B must not see user A's task
    response = await client.get("/api/v1/tasks/", headers=headers_b)
    assert response.status_code == 200
    descriptions = [t["description"] for t in response.json()]
    assert unique_desc not in descriptions


@pytest.mark.asyncio
async def test_list_tasks_requires_auth(client: AsyncClient) -> None:
    response = await client.get("/api/v1/tasks/")
    assert response.status_code == 401


# ── UPDATE ────────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_update_task_complete(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    create_resp = await client.post(
        "/api/v1/tasks/",
        json={"description": "Task to complete"},
        headers=auth_headers,
    )
    task_id = create_resp.json()["id"]

    response = await client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"is_completed": True},
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()["is_completed"] is True


@pytest.mark.asyncio
async def test_update_task_uncomplete(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    create_resp = await client.post(
        "/api/v1/tasks/",
        json={"description": "Task to uncomplete"},
        headers=auth_headers,
    )
    task_id = create_resp.json()["id"]

    await client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"is_completed": True},
        headers=auth_headers,
    )
    response = await client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"is_completed": False},
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()["is_completed"] is False


@pytest.mark.asyncio
async def test_update_task_not_found(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    import uuid

    fake_id = str(uuid.uuid4())
    response = await client.patch(
        f"/api/v1/tasks/{fake_id}",
        json={"is_completed": True},
        headers=auth_headers,
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_update_task_other_user_forbidden(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    """User B cannot update User A's task — returns 404 (not 403)."""
    import uuid as _uuid

    create_resp = await client.post(
        "/api/v1/tasks/",
        json={"description": "Owner A task"},
        headers=auth_headers,
    )
    task_id = create_resp.json()["id"]

    email_b = f"user_b2_{_uuid.uuid4().hex[:8]}@example.com"
    await client.post(
        "/api/v1/auth/register",
        json={"email": email_b, "password": "securepassword"},
    )
    resp_b = await client.post(
        "/api/v1/auth/login",
        json={"email": email_b, "password": "securepassword"},
    )
    headers_b = {"Authorization": f"Bearer {resp_b.json()['access_token']}"}

    response = await client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"is_completed": True},
        headers=headers_b,
    )
    assert response.status_code == 404


# ── DELETE ────────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_delete_task_success(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    create_resp = await client.post(
        "/api/v1/tasks/",
        json={"description": "Task to delete"},
        headers=auth_headers,
    )
    task_id = create_resp.json()["id"]

    response = await client.delete(
        f"/api/v1/tasks/{task_id}", headers=auth_headers
    )
    assert response.status_code == 204

    list_resp = await client.get("/api/v1/tasks/", headers=auth_headers)
    ids = [t["id"] for t in list_resp.json()]
    assert task_id not in ids


@pytest.mark.asyncio
async def test_delete_task_not_found(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    import uuid

    fake_id = str(uuid.uuid4())
    response = await client.delete(
        f"/api/v1/tasks/{fake_id}", headers=auth_headers
    )
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_delete_task_other_user_forbidden(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    """User B cannot delete User A's task — returns 404."""
    import uuid as _uuid

    create_resp = await client.post(
        "/api/v1/tasks/",
        json={"description": "Owner A task for delete"},
        headers=auth_headers,
    )
    task_id = create_resp.json()["id"]

    email_b = f"user_b3_{_uuid.uuid4().hex[:8]}@example.com"
    await client.post(
        "/api/v1/auth/register",
        json={"email": email_b, "password": "securepassword"},
    )
    resp_b = await client.post(
        "/api/v1/auth/login",
        json={"email": email_b, "password": "securepassword"},
    )
    headers_b = {"Authorization": f"Bearer {resp_b.json()['access_token']}"}

    response = await client.delete(
        f"/api/v1/tasks/{task_id}", headers=headers_b
    )
    assert response.status_code == 404
