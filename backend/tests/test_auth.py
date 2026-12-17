from fastapi.testclient import TestClient
from httpx2 import Response

from tests.conftest import AuthHeaders

PASSWORD = "correct-horse-battery"


def register(client: TestClient, email: str, password: str = PASSWORD) -> Response:
    return client.post("/api/auth/register", json={"email": email, "password": password})


def login(client: TestClient, email: str, password: str = PASSWORD) -> Response:
    return client.post("/api/auth/login", data={"username": email, "password": password})


def test_register_creates_user(client: TestClient) -> None:
    response = register(client, "New.User@Example.com")
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "new.user@example.com"
    assert body["is_active"] is True
    assert "password" not in body
    assert "hashed_password" not in body


def test_register_duplicate_email_returns_409(client: TestClient) -> None:
    assert register(client, "bob@example.com").status_code == 201
    response = register(client, "BOB@example.com")
    assert response.status_code == 409
    assert response.json() == {"detail": "A user with this email already exists"}


def test_register_validates_input(client: TestClient) -> None:
    response = register(client, "not-an-email", "short")
    assert response.status_code == 422
    body = response.json()
    assert isinstance(body["detail"], str)
    assert {error["field"] for error in body["errors"]} == {"email", "password"}


def test_login_success_returns_token(client: TestClient) -> None:
    register(client, "carol@example.com")
    response = login(client, "carol@example.com")
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]


def test_login_wrong_password_returns_401(client: TestClient) -> None:
    register(client, "dave@example.com")
    response = login(client, "dave@example.com", "wrong-password")
    assert response.status_code == 401
    assert response.json() == {"detail": "Incorrect email or password"}


def test_login_unknown_email_returns_401(client: TestClient) -> None:
    response = login(client, "nobody@example.com")
    assert response.status_code == 401


def test_me_returns_current_user(client: TestClient, auth_headers: AuthHeaders) -> None:
    response = client.get("/api/users/me", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "alice@example.com"


def test_me_without_token_returns_401(client: TestClient) -> None:
    response = client.get("/api/users/me")
    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}


def test_me_with_invalid_token_returns_401(client: TestClient) -> None:
    response = client.get("/api/users/me", headers={"Authorization": "Bearer not-a-real-token"})
    assert response.status_code == 401
    assert response.json() == {"detail": "Could not validate credentials"}
