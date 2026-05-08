import uuid

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.tasks import repository as task_repo
from app.tasks.models import Task


async def create_task(
    db: AsyncSession, user_id: uuid.UUID, description: str
) -> Task:
    return await task_repo.create_task(db, user_id, description)


async def get_tasks(db: AsyncSession, user_id: uuid.UUID) -> list[Task]:
    return await task_repo.get_tasks_by_user(db, user_id)


async def update_task(
    db: AsyncSession, task_id: uuid.UUID, user_id: uuid.UUID, is_completed: bool
) -> Task:
    task = await task_repo.get_task_by_id_and_user(db, task_id, user_id)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Task not found"
        )
    return await task_repo.update_task_completion(db, task, is_completed)


async def delete_task(
    db: AsyncSession, task_id: uuid.UUID, user_id: uuid.UUID
) -> None:
    task = await task_repo.get_task_by_id_and_user(db, task_id, user_id)
    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Task not found"
        )
    await task_repo.delete_task(db, task)
