# Roadmap de modernização

Cada fase é pequena, entregável por si só e tem **critério de aceite verificável por comando**. Isso permite que um agente (Claude Code) execute as fases de forma autônoma e pare só nos passos marcados como 🧑 **ação humana**.

Status: ⬜ a fazer · 🟨 em andamento · ✅ concluída

| # | Fase | Status |
|---|---|---|
| 0 | Documentação | ✅ |
| 1 | Esqueleto do monorepo | ✅ |
| 2 | Auth, upload e indexação | ⬜ |
| 3 | Agente de análise | ⬜ |
| 4 | Agente de chat | ⬜ |
| 5 | Frontend completo | ⬜ |
| 6 | Deploy e CI | ⬜ |
| 7 | Limpeza do legado | ⬜ |
| 8 | (futura) Análises via Cloud Tasks | ⬜ |

---

## Fase 0 — Documentação ✅
- `docs/00`–`07`, ADRs 0001–0006, constituição (`.specify/memory/constitution.md`), `readme.md` reescrito e `CLAUDE.md`.
- **Aceite**: todos os arquivos existem e os links relativos resolvem.

## Fase 1 — Esqueleto do monorepo ✅
- Mover o código Streamlit para `legacy/` (`app.py`, `page/`, `src/`, `.streamlit/`, `requirements.txt`). Apagar `__pycache__` versionados.
- `api/`: FastAPI com `GET /health` e `GET /criteria`, `pyproject.toml` (gerenciado com `uv`), `ruff` e `pytest`.
- `web/`: Vue 3 + Vite + TS + Tailwind (tokens do design system), layout com sidebar e páginas vazias, `vitest`.
- `firebase.json` (hosting, emuladores, rewrite `/api/**`), `firestore.rules`, `storage.rules`, `.firebaserc` com placeholder.
- `Makefile`: `install`, `dev`, `test`, `lint`.
- **Aceite**: `make lint test` passa; `npm --prefix web run build` passa; `curl localhost:8080/health` responde 200.

## Fase 2 — Auth, upload e indexação
- Dependência `verify_user` (ID token → `uid`) via `firebase-admin`.
- `POST /reports` e `DELETE /reports/{id}`: PDF → Storage → páginas → chunks → embeddings (Vertex) → Firestore.
- Interface `ReportIndex` com as variantes `FirestoreReportIndex` e `InMemoryReportIndex`. Embedder injetável (fake nos testes).
- Regras Firestore/Storage conforme [03-modelo-de-dados.md](03-modelo-de-dados.md).
- 🧑 Criar o projeto Firebase/GCP com billing, habilitar as APIs (Firestore, Storage, Vertex AI, Run, Secret Manager), executar `firebase login` / `gcloud auth login` e criar o índice vetorial.
- **Aceite**: pytest com os emuladores (upload de PDF de teste gera `pages` e `chunks`; 401 sem token; 404 no relatório de outro usuário). Teste das regras com `@firebase/rules-unit-testing`.

## Fase 3 — Agente de análise
- `api/app/criteria.py` (fonte única), prompt portado e ferramentas `search_report`, `find_exact_term`, `read_pages` e `submit_evaluation`.
- `analyze_item(uid, reportId, analysisId, page)` **idempotente**, agregação (`averages`, `overallScore`, `riskLevel`) e `POST /reports/{id}/analyses` com `BackgroundTasks`.
- Registro de `usage`/custo.
- **Aceite**: testes unitários das ferramentas e da agregação; teste do fluxo completo com agente simulado; `pytest -m live` opcional com uma página real.

## Fase 4 — Agente de chat
- Rotas de chat, SSE (`tool`, `delta`, `done`, `error`), histórico no Firestore e ferramenta `get_analysis_results`.
- **Aceite**: teste com `httpx` consumindo o SSE e agente simulado; mensagens gravadas.

## Fase 5 — Frontend completo
- Login Google; **Relatórios** (upload + lista em tempo real); **Análise** (seleção de páginas, progresso, `PageItemCard`); **Dashboard** (`ScoreGauge`, `CriteriaBarChart`, tabela); **Chat**; **Critérios** (de `GET /criteria`); **Padrão GRI** e **Sobre** (textos de `legacy/page/*`).
- **Aceite**: `vitest` nos utilitários de score e componentes-chave; build sem warnings de tipo.
- 🧑 Revisão visual.

## Fase 6 — Deploy e CI
- `api/Dockerfile`; `gcloud run deploy --source api` com `--no-cpu-throttling`, `--timeout=3600` e o secret `ANTHROPIC_API_KEY`; Firebase Hosting com rewrite para o serviço.
- GitHub Actions: lint + testes em PR; deploy na branch principal (Workload Identity Federation do GCP, sem chave JSON).
- 🧑 Cadastrar o segredo no Secret Manager e configurar a WIF no GitHub.
- **Aceite**: pipeline verde; `GET https://<app>.web.app/api/health` responde 200; smoke test manual de upload, análise e chat.

## Fase 7 — Limpeza do legado
- Remover `legacy/` e referências a LangChain, OpenAI e Streamlit. Atualizar os docs (marcar `01-arquitetura-atual.md` como histórico).
- **Aceite**: `grep -ri "langchain\|openai\|streamlit"` sem ocorrências fora de `docs/`.

## Fase 8 (futura) — Análises via Cloud Tasks
- `POST /analyses` grava o documento e enfileira **uma task por página** numa fila Cloud Tasks.
- A fila chama `POST /internal/analyses/{id}/items/{page}` no Cloud Run, autenticada por token OIDC da service account. Esse endpoint só aceita chamadas da fila.
- Retry com backoff, `max-dispatches-per-second` e `max-concurrent-dispatches` controlam o ritmo de chamadas ao Claude.
- A conclusão é detectada por `doneItems == totalItems` (incremento transacional), que dispara a agregação.
- Remove `BackgroundTasks` e `--no-cpu-throttling`.
- **Gatilhos para antecipar**: análises acima de ~15 min, perda de trabalho em restart de instância, rate limit do Claude ou muitos usuários simultâneos.
- **Aceite**: teste com fila simulada; análise de 20+ páginas conclui mesmo com falha simulada seguida de retry. ADR 0006 passa a "Aceito".

---

## Reaproveitamento do legado

| Origem | Destino |
|---|---|
| `src/scripts/analysis/prompt.py` (`template`) | `api/app/agents/analysis_prompt.py` |
| `src/scripts/chat/prompt.py` (`prompt`, `saudacao`) | `api/app/agents/chat_prompt.py`; saudação no front |
| `src/scripts/analysis/criteria.py` | `api/app/criteria.py` |
| `analiser.py:Avaliacao` | `CriterionScore` (Pydantic) |
| `page/score_page.py` (média por critério, linha "Bom (4)") | `web/src/lib/score.ts` + `CriteriaBarChart` |
| `page/about_page.py`, `page/gri_page.py` | `web/src/content/*.md` |
| `src/img/logo.png`, `icone.png` | `web/public/` |
