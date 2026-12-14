# CLAUDE.md — guia para agentes

## Onde estamos
O projeto está em migração do Streamlit legado para Vue + FastAPI + Firebase + Claude Agent SDK. **Antes de qualquer tarefa, leia `docs/07-roadmap.md`** para saber a fase atual e o critério de aceite. Princípios inegociáveis: `.specify/memory/constitution.md`.

## Mapa
- `docs/`: documentação (PT-BR). Fonte da verdade para arquitetura (`02`), dados (`03`), API (`04`), agentes (`05`) e design (`06`).
- `api/`: FastAPI (a partir da fase 1).
- `web/`: Vue 3 (a partir da fase 1).
- `legacy/`: Streamlit antigo, só como referência (a partir da fase 1; removido na fase 7). Até lá ele fica na raiz: `app.py`, `page/`, `src/`.

## Comandos (a partir da fase 1)
- `make install`: dependências (`uv` para a API, `npm` para o web).
- `make dev`: emuladores Firebase + API (`:8080`) + Vite (`:5173`).
- `make lint`: `ruff` + `eslint`/`vue-tsc`.
- `make test`: `pytest` (sem serviços pagos) + `vitest`.
- `pytest -m live`: testes reais contra o Claude/Vertex (precisam de credenciais; não rodam no CI).

## Convenções
- Código e identificadores em inglês; docs, UI e mensagens de erro em PT-BR.
- Todo dado fica sob `users/{uid}`; `uid` vem só do token verificado.
- Ferramentas de agente: contexto do usuário por closure; `allowed_tools` restrito às ferramentas `mcp__report__*`.
- Modelo via env `CLAUDE_MODEL` (padrão `claude-opus-5-5`).
- LLM e embeddings simulados nos testes (`InMemoryReportIndex`, embedder fake, agente fake).
- Ao mudar contrato, modelo de dados ou agentes: atualizar o doc correspondente no mesmo commit e o status no roadmap.

## Fluxo autônomo por fase
1. Ler a fase no roadmap e marcá-la 🟨.
2. Implementar o mínimo para o critério de aceite.
3. Rodar o comando de aceite e corrigir até passar.
4. Marcar ✅ e atualizar os docs.
5. Parar e pedir à usuária só nos passos marcados como 🧑 ação humana.
