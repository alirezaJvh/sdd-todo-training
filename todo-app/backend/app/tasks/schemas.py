import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator


class CreateTaskRequest(BaseModel):
    description: str = Field(min_length=1)

    @field_validator("description")
    @classmethod
    def description_not_blank(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("Description cannot be blank")
        return stripped


class UpdateTaskRequest(BaseModel):
    is_completed: bool


class TaskResponse(BaseModel):
    id: uuid.UUID
    description: str
    is_completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}
