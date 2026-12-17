from fastapi import APIRouter

from app.core.deps import CurrentUser
from app.models import User
from app.schemas.user import UserRead

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserRead, summary="Get the current user")
def read_me(current_user: CurrentUser) -> User:
    return current_user
