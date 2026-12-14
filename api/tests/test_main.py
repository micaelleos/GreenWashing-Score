from fastapi.testclient import TestClient

from app.criteria import CRITERIA_IDS
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_criteria_lists_seven_unique_criteria():
    response = client.get("/criteria")
    assert response.status_code == 200
    body = response.json()
    assert len(body) == 7
    assert [c["id"] for c in body] == list(CRITERIA_IDS)
    assert len(set(CRITERIA_IDS)) == 7
    assert all(c["name"] and c["description"] for c in body)
