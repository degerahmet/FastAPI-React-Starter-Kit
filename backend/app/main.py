import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import api_router, health
from app.core.config import DEV_SECRET_KEY, settings
from app.core.errors import register_error_handlers

logger = logging.getLogger(__name__)

TAGS = [
    {"name": "auth", "description": "Register and log in."},
    {"name": "users", "description": "The current user."},
    {"name": "items", "description": "Example CRUD resource owned by the current user."},
    {"name": "health", "description": "Liveness and database check."},
]


def create_app() -> FastAPI:
    if settings.secret_key == DEV_SECRET_KEY:
        logger.warning("Using the development SECRET_KEY. Set a real one before deploying.")

    app = FastAPI(
        title="FastAPI React Starter",
        version="0.1.0",
        openapi_tags=TAGS,
    )
    # Tokens travel in the Authorization header, not cookies, so credentials stay off.
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_error_handlers(app)
    app.include_router(health.router)
    app.include_router(api_router)
    return app


app = create_app()
