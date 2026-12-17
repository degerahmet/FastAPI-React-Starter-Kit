"""Create a demo user with a few items. Safe to run more than once.

Run with `make seed` or `python -m app.seed`.
"""

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import Item, User

DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "demo-password"

DEMO_ITEMS = [
    ("Read the README", "Start with the quickstart and the project structure."),
    ("Add a new resource", "Follow the step-by-step guide in the README."),
    ("Change SECRET_KEY", "Generate a random value before deploying anywhere."),
    ("Ship something", None),
]


def seed() -> None:
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == DEMO_EMAIL)) is not None:
            print(f"Demo user {DEMO_EMAIL} already exists, nothing to do.")
            return
        user = User(email=DEMO_EMAIL, hashed_password=hash_password(DEMO_PASSWORD))
        db.add(user)
        db.flush()
        db.add_all(
            Item(title=title, description=description, owner_id=user.id)
            for title, description in DEMO_ITEMS
        )
        db.commit()
        print(f"Created {DEMO_EMAIL} (password: {DEMO_PASSWORD}) with {len(DEMO_ITEMS)} items.")


if __name__ == "__main__":
    seed()
