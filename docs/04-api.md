# Contrato da API

Base: `/api` (via rewrite do Firebase Hosting; localmente, `http://localhost:8080`).
Autenticação: `Authorization: Bearer <Firebase ID token>` em todas as rotas, exceto as marcadas como **pública**.
Formato: JSON, exceto upload (multipart) e chat (SSE).

## Erros

```json
{ "error": { "code": "report_not_found", "message": "Relatório não encontrado." } }
```

| HTTP | Quando |
|---|---|
| 400 | Entrada inválida (`invalid_page_range`, `invalid_file`, `report_not_ready`). |
| 401 | Token ausente ou inválido (`unauthenticated`). |
| 404 | Recurso inexistente ou de outro usuário (`*_not_found`). |
| 413 | Arquivo grande demais (`file_too_large`). |
| 429 | Limite de uso (`rate_limited`). |
| 500 | Erro interno (`internal`). |

## Rotas

### `GET /health` (pública)
`200 {"status": "ok"}`

### `GET /criteria` (pública)
`200 [{"id": "verifiability", "name": "Verificabilidade dos Dados", "description": "..."}]`

### `POST /reports`
Multipart com o campo `file` (PDF, até 30 MB e 400 páginas).
`202 {"id": "<reportId>", "status": "processing"}`
Em background: salva no Storage, extrai páginas, gera chunks e embeddings, e grava `status: ready` (ou `error`).

### `DELETE /reports/{reportId}`
`204`. Remove o PDF e todos os dados do relatório.

### `POST /reports/{reportId}/analyses`
```json
{ "startPage": 10, "endPage": 15 }
```
Validação: `1 ≤ startPage ≤ endPage ≤ pageCount`, com no máximo 30 páginas, e o relatório em `ready`.
`202 {"id": "<analysisId>", "status": "queued"}`
O progresso é acompanhado pelo front via Firestore (`analyses/{id}` e `items`).

### `POST /reports/{reportId}/chats`
`201 {"id": "<chatId>"}`

### `POST /reports/{reportId}/chats/{chatId}/messages`
```json
{ "content": "Quais metas de emissões o relatório apresenta?" }
```
Resposta: `text/event-stream`.

| Evento | `data` |
|---|---|
| `tool` | `{"name": "search_report", "input": {...}}`, para o indicador "pesquisando…". |
| `delta` | `{"text": "..."}`, trecho da resposta. |
| `done` | `{"messageId": "...", "sources": [12, 14]}` |
| `error` | `{"code": "...", "message": "..."}` |

A mensagem do usuário e a resposta final são gravadas em `messages` pela API.

## Convenções
- Rotas e campos em inglês; mensagens de erro (`message`) em PT-BR.
- Toda rota com `{reportId}` confere se o relatório pertence ao `uid` do token. Se não pertencer, responde 404, nunca 403.
- O OpenAPI gerado pelo FastAPI fica em `/docs` apenas fora de produção.
