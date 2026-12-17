from typing import Annotated, Any

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.deps import CurrentUser, SessionDep
from app.models import Item, User
from app.schemas.item import ItemCreate, ItemPage, ItemRead, ItemUpdate

router = APIRouter(prefix="/items", tags=["items"])

NOT_FOUND: dict[int | str, dict[str, Any]] = {404: {"description": "Item not found"}}


def get_owned_item(db: Session, user: User, item_id: int) -> Item:
    # Items owned by someone else return 404, not 403, so their existence is not revealed.
    item = db.scalar(select(Item).where(Item.id == item_id, Item.owner_id == user.id))
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Item not found")
    return item


@router.get("", response_model=ItemPage, summary="List your items, newest first")
def list_items(
    db: SessionDep,
    user: CurrentUser,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> ItemPage:
    owned = Item.owner_id == user.id
    total = db.scalar(select(func.count()).select_from(Item).where(owned)) or 0
    rows = db.scalars(
        select(Item)
        .where(owned)
        .order_by(Item.created_at.desc(), Item.id.desc())
        .limit(limit)
        .offset(offset)
    ).all()
    return ItemPage(
        items=[ItemRead.model_validate(row) for row in rows],
        total=total,
        limit=limit,
        offset=offset,
    )


@router.post(
    "",
    response_model=ItemRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create an item",
)
def create_item(payload: ItemCreate, db: SessionDep, user: CurrentUser) -> Item:
    item = Item(**payload.model_dump(), owner_id=user.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("/{item_id}", response_model=ItemRead, summary="Get an item", responses=NOT_FOUND)
def read_item(item_id: int, db: SessionDep, user: CurrentUser) -> Item:
    return get_owned_item(db, user, item_id)


@router.patch("/{item_id}", response_model=ItemRead, summary="Update an item", responses=NOT_FOUND)
def update_item(item_id: int, payload: ItemUpdate, db: SessionDep, user: CurrentUser) -> Item:
    item = get_owned_item(db, user, item_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an item",
    responses=NOT_FOUND,
)
def delete_item(item_id: int, db: SessionDep, user: CurrentUser) -> None:
    item = get_owned_item(db, user, item_id)
    db.delete(item)
    db.commit()
