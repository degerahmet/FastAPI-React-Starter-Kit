from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.deps import SessionDep

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    summary="Check that the API and the database are reachable",
    responses={503: {"description": "Database is unavailable"}},
)
def health(db: SessionDep) -> JSONResponse:
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "error", "database": "unavailable"},
        )
    return JSONResponse({"status": "ok", "database": "ok"})
