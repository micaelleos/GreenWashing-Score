# ADR 0006 — Análises via Cloud Tasks

- **Status**: Proposto (fase 8 do roadmap)
- **Data**: 2026-12-14

## Contexto
Na primeira versão, a análise roda em `BackgroundTasks` dentro da instância do Cloud Run ([ADR 0002](0002-api-fastapi-cloud-run.md)). Isso é simples, mas:
- não tem retry;
- se a instância reiniciar, o trabalho se perde;
- não há controle da concorrência das chamadas ao Claude;
- obriga a CPU a ficar sempre alocada.

## Decisão (proposta)
- `POST /reports/{id}/analyses` grava `analyses/{id}` (`queued`) e enfileira **uma task por página** numa fila **Cloud Tasks**.
- A fila chama `POST /internal/analyses/{id}/items/{page}` no mesmo serviço Cloud Run, com **token OIDC** da service account da fila. A rota rejeita qualquer outro chamador.
- O endpoint executa `analyze_item` (já idempotente desde a fase 3) e incrementa `doneItems` numa transação. Quem completar o último item dispara a agregação.
- A configuração da fila define o retry com backoff exponencial, `max-dispatches-per-second` e `max-concurrent-dispatches`, ajustados ao rate limit da API Claude.

## Gatilhos para adotar
Análises acima de ~15 min, perda de trabalho em restarts, erros 429 do Claude ou crescimento de usuários simultâneos.

## Consequências
- ✅ Retry automático, ritmo controlado e sem dependência de CPU sempre alocada.
- ⚠️ Mais um recurso de infraestrutura (fila e IAM) e um endpoint interno a proteger.
