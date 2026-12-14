.PHONY: install dev dev-api dev-web emulators lint test

install:
	cd api && uv sync
	cd web && npm install

dev:
	$(MAKE) -j3 emulators dev-api dev-web

emulators:
	npx -y firebase-tools@latest emulators:start --project demo-gri-score

dev-api:
	cd api && uv run uvicorn app.main:app --reload --port 8080

dev-web:
	cd web && npm run dev

lint:
	cd api && uv run ruff check . && uv run ruff format --check .
	cd web && npm run typecheck

test:
	cd api && uv run pytest
	cd web && npm test
