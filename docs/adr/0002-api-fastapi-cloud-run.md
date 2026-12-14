# ADR 0002 — API em FastAPI no Cloud Run

- **Status**: Aceito
- **Data**: 2026-12-14

## Contexto
A lógica de IA precisa ficar separada do frontend, rodar num serviço Google e reaproveitar o conhecimento em Python do projeto.

## Decisão
API **FastAPI (Python 3.12)** num container no **Cloud Run**. O trabalho longo (indexação e análise) roda em `BackgroundTasks`, com CPU sempre alocada (`--no-cpu-throttling`), `min-instances=0` e `timeout=3600`.

Alternativas descartadas:
- **Cloud Functions**: limites de tempo mais curtos e um empacotamento menos flexível para o Agent SDK.
- **GKE**: complexidade desnecessária.

## Consequências
- ✅ Escala a zero, deploy simples (`gcloud run deploy --source`).
- ⚠️ `BackgroundTasks` não tem retry. Se a instância reiniciar, a análise em curso para. Isso é mitigado pela idempotência de `analyze_item` e resolvido de vez na fase 8 ([ADR 0006](0006-cloud-tasks.md)).
