# Constituição do GRI Score

## Princípios

### I. Simplicidade primeiro
Escolher sempre a solução mais simples que atende ao requisito atual (YAGNI). Todo serviço, dependência ou camada nova precisa de justificativa registrada num ADR em `docs/adr/`. Melhorias especulativas entram no roadmap como fase futura, não no código.

### II. Separação frontend / API
O frontend (`web/`, Vue) nunca chama LLMs nem grava no banco. Ele só lê o Firestore do próprio usuário e executa ações pela API (`api/`). A API é a única dona da escrita de dados e das chamadas de IA.

### III. Segurança por usuário (inegociável)
Todo dado fica sob `users/{uid}`. Toda rota da API deriva o `uid` do ID token Firebase verificado e nunca de parâmetros do cliente ou do modelo. Recursos de outro usuário retornam 404. Ferramentas de agente recebem o contexto do usuário por closure.

### IV. Testes automatizados por fase
Cada fase do roadmap termina com um critério de aceite verificável por comando (`make test`, build, curl). Testes não dependem de serviços pagos: LLM e embeddings são simulados por padrão, e testes reais ficam sob `pytest -m live`.

### V. Documentação viva
Mudanças de arquitetura, contrato de API, modelo de dados ou agentes atualizam o documento correspondente em `docs/` no mesmo commit. O `docs/07-roadmap.md` reflete o status real das fases.

## Restrições técnicas
- Frontend: Vue 3 + Vite + TypeScript + Tailwind, no Firebase Hosting.
- Backend: Python 3.12 + FastAPI, no Cloud Run.
- Dados: Firestore + Cloud Storage for Firebase; autenticação com Firebase Auth (Google).
- IA: Claude Agent SDK (modelo padrão `claude-opus-5-5`); embeddings no Vertex AI.
- Documentação e UI em PT-BR; identificadores de código em inglês.
- Segredos somente no Secret Manager; nada de credenciais no repositório.

## Fluxo de desenvolvimento
- Uma fase do roadmap por branch/PR, com lint e testes verdes no CI.
- Passos que exigem credenciais ou decisões de produto ficam marcados como "ação humana" no roadmap.

## Governança
Esta constituição prevalece sobre preferências individuais. Emendas exigem um ADR e o incremento de versão (MAJOR para remoção de princípio, MINOR para adição, PATCH para redação).

**Versão**: 1.0.0 | **Ratificada**: 2026-12-14 | **Última emenda**: 2026-12-14
