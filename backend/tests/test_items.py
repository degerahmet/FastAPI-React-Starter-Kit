from collections.abc import Callable
from typing import Any

from fastapi.testclient import TestClient

from tests.conftest import AuthHeaders


def create_item(client: TestClient, headers: AuthHeaders, **fields: Any) -> dict[str, Any]:
    payload = {"title": "Buy milk", **fields}
    response = client.post("/api/items", json=payload, headers=headers)
    assert response.status_code == 201, response.text
    item: dict[str, Any] = response.json()
    return item


def test_items_require_authentication(client: TestClient) -> None:
    assert client.get("/api/items").status_code == 401
    assert client.post("/api/items", json={"title": "x"}).status_code == 401


def test_create_item(client: TestClient, auth_headers: AuthHeaders) -> None:
    item = create_item(client, auth_headers, title="  Write tests  ", description="All of them")
    assert item["title"] == "Write tests"
    assert item["description"] == "All of them"
    assert {"id", "created_at", "updated_at"} <= item.keys()


def test_create_item_rejects_empty_title(client: TestClient, auth_headers: AuthHeaders) -> None:
    response = client.post("/api/items", json={"title": "   "}, headers=auth_headers)
    assert response.status_code == 422
    assert response.json()["errors"][0]["field"] == "title"


def test_list_items(client: TestClient, auth_headers: AuthHeaders) -> None:
    create_item(client, auth_headers, title="First")
    create_item(client, auth_headers, title="Second")
    response = client.get("/api/items", headers=auth_headers)
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2
    assert [item["title"] for item in body["items"]] == ["Second", "First"]


def test_get_item(client: TestClient, auth_headers: AuthHeaders) -> None:
    item = create_item(client, auth_headers)
    response = client.get(f"/api/items/{item['id']}", headers=auth_headers)
    assert response.status_code == 200
    assert response.json() == item


def test_get_missing_item_returns_404(client: TestClient, auth_headers: AuthHeaders) -> None:
    response = client.get("/api/items/9999", headers=auth_headers)
    assert response.status_code == 404
    assert response.json() == {"detail": "Item not found"}


def test_update_item_is_partial(client: TestClient, auth_headers: AuthHeaders) -> None:
    item = create_item(client, auth_headers, title="Old", description="Keep me")
    response = client.patch(f"/api/items/{item['id']}", json={"title": "New"}, headers=auth_headers)
    assert response.status_code == 200
    body = response.json()
    assert body["title"] == "New"
    assert body["description"] == "Keep me"


def test_update_item_rejects_null_title(client: TestClient, auth_headers: AuthHeaders) -> None:
    item = create_item(client, auth_headers)
    response = client.patch(f"/api/items/{item['id']}", json={"title": None}, headers=auth_headers)
    assert response.status_code == 422


def test_delete_item(client: TestClient, auth_headers: AuthHeaders) -> None:
    item = create_item(client, auth_headers)
    response = client.delete(f"/api/items/{item['id']}", headers=auth_headers)
    assert response.status_code == 204
    assert client.get(f"/api/items/{item['id']}", headers=auth_headers).status_code == 404


def test_users_cannot_access_each_others_items(
    client: TestClient, make_user: Callable[[str], AuthHeaders]
) -> None:
    alice = make_user("alice@example.com")
    bob = make_user("bob@example.com")
    item = create_item(client, alice, title="Alice's secret")
    url = f"/api/items/{item['id']}"

    assert client.get(url, headers=bob).status_code == 404
    assert client.patch(url, json={"title": "Hacked"}, headers=bob).status_code == 404
    assert client.delete(url, headers=bob).status_code == 404
    assert client.get("/api/items", headers=bob).json() == {
        "items": [],
        "total": 0,
        "limit": 20,
        "offset": 0,
    }

    # Alice's item is untouched.
    response = client.get(url, headers=alice)
    assert response.status_code == 200
    assert response.json()["title"] == "Alice's secret"


def test_pagination(client: TestClient, auth_headers: AuthHeaders) -> None:
    for number in range(1, 6):
        create_item(client, auth_headers, title=f"Item {number}")

    response = client.get("/api/items?limit=2&offset=2", headers=auth_headers)
    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 5
    assert body["limit"] == 2
    assert body["offset"] == 2
    assert [item["title"] for item in body["items"]] == ["Item 3", "Item 2"]

    last_page = client.get("/api/items?limit=2&offset=4", headers=auth_headers).json()
    assert [item["title"] for item in last_page["items"]] == ["Item 1"]


def test_pagination_rejects_invalid_limit(client: TestClient, auth_headers: AuthHeaders) -> None:
    assert client.get("/api/items?limit=0", headers=auth_headers).status_code == 422
    assert client.get("/api/items?limit=101", headers=auth_headers).status_code == 422
