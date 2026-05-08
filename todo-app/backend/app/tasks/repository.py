import uuid

from sqlalchemy import asc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.tasks.models import Task


async def create_task(
    db: AsyncSession, user_id: uuid.UUID, description: str
) -> Task:
    task = Task(user_id=user_id, description=description)
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return task


async def get_tasks_by_user(db: AsyncSession, user_id: uuid.UUID) -> list[Task]:
    result = await db.execute(
        select(Task).where(Task.user_id == user_id).order_by(asc(Task.created_at))
    )
    return list(result.scalars().all())


async def get_task_by_id_and_user(
    db: AsyncSession, task_id: uuid.UUID, user_id: uuid.UUID
) -> Task | None:
    result = await db.execute(
        select(Task).where(Task.id == task_id, Task.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def update_task_completion(
    db: AsyncSession, task: Task, is_completed: bool
) -> Task:
    task.is_completed = is_completed
    await db.commit()
    await db.refresh(task)
    return task


async def delete_task(db: AsyncSession, task: Task) -> None:
    await db.delete(task)
    await db.commit()
