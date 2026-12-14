from dataclasses import asdict

from fastapi import FastAPI

from app.criteria import CRITERIA

app = FastAPI(title="GRI Score API", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/criteria")
def list_criteria() -> list[dict[str, str]]:
    return [asdict(c) for c in CRITERIA]
