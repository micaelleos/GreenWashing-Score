# ADR 0003 — Firestore como banco de dados

- **Status**: Aceito
- **Data**: 2026-12-14

## Contexto
Hoje não há persistência (tudo fica em memória). O requisito é usar Firebase.

## Decisão
**Firestore** (modo nativo) para todos os dados da aplicação, organizados sob `users/{uid}`. **Cloud Storage for Firebase** guarda os PDFs. A busca vetorial nativa do Firestore (`find_nearest`) dispensa um banco vetorial separado.

## Consequências
- ✅ Um único banco para dados, status em tempo real e vetores.
- ✅ Regras de segurança por usuário de forma declarativa.
- ⚠️ Documentos limitados a 1 MiB: por isso texto por página e chunks ficam em subcoleções.
- ⚠️ Consultas analíticas são limitadas. As agregações (médias) são calculadas e gravadas pela API ao concluir a análise.
