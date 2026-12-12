import os
from uuid import uuid4

# Use an isolated database for automated tests.
os.environ["DATABASE_URL"] = "sqlite:///./test_interntrack.db"
os.environ["SECRET_KEY"] = "local-testing-only-secret-key-for-interntrack-automated-tests"

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def create_test_user():
    email = f"{uuid4()}@example.com"
    password = "TestPassword123!"

    response = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": password,
        },
    )

    assert response.status_code == 201

    response = client.post(
        "/auth/login",
        data={
            "username": email,
            "password": password,
        },
    )

    assert response.status_code == 200

    token = response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


def test_health():
    response = client.get("/health")
    assert response.status_code == 200


def test_unauthorized_access():
    response = client.get("/applications")
    assert response.status_code == 401


def test_invalid_login():
    response = client.post(
        "/auth/login",
        data={
            "username": "nonexistent@example.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401


def test_create_application():
    headers = create_test_user()

    response = client.post(
        "/applications",
        headers=headers,
        json={
            "company": "Amazon",
            "jobTitle": "Software Engineer Intern",
            "applicationDate": "2026-12-12",
            "status": "Applied",
        },
    )

    assert response.status_code == 201
    assert response.json()["company"] == "Amazon"


def test_application_crud():
    headers = create_test_user()

    payload = {
        "company": "Google",
        "jobTitle": "Software Engineer Intern",
        "applicationDate": "2026-12-12",
        "status": "Applied",
    }

    response = client.post(
        "/applications",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 201

    application_id = response.json()["id"]

    response = client.get(
        "/applications",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1

    payload["status"] = "Interview"

    response = client.put(
        f"/applications/{application_id}",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Interview"

    response = client.delete(
        f"/applications/{application_id}",
        headers=headers,
    )

    assert response.status_code in (200, 204)

    response = client.get(
        "/applications",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_user_data_isolation():
    user_one = create_test_user()
    user_two = create_test_user()

    payload = {
        "company": "Microsoft",
        "jobTitle": "Software Engineer Intern",
        "applicationDate": "2026-12-12",
        "status": "Applied",
    }

    response = client.post(
        "/applications",
        headers=user_one,
        json=payload,
    )

    assert response.status_code == 201

    application_id = response.json()["id"]

    response = client.get(
        "/applications",
        headers=user_two,
    )

    assert response.status_code == 200
    assert response.json() == []

    response = client.put(
        f"/applications/{application_id}",
        headers=user_two,
        json=payload,
    )

    assert response.status_code == 404

    response = client.delete(
        f"/applications/{application_id}",
        headers=user_two,
    )

    assert response.status_code == 404