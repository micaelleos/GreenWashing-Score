# ADR 0001 — Frontend em Vue 3 no Firebase Hosting

- **Status**: Aceito
- **Data**: 2026-12-14

## Contexto
A UI atual em Streamlit mistura interface, estado e chamadas de LLM no mesmo processo. Isso impede o uso multiusuário, o tempo real e um visual profissional.

## Decisão
SPA em **Vue 3 + Vite + TypeScript**, com Vue Router, Pinia e Tailwind, hospedada no **Firebase Hosting**. A leitura de dados é feita direto do Firestore (tempo real) e as ações passam pela API (`/api/**` via rewrite).

## Consequências
- ✅ Deploy estático barato, com CDN e domínio único (sem CORS em produção).
- ✅ Atualização em tempo real sem polling.
- ⚠️ Exige regras de segurança no Firestore bem testadas.
- ⚠️ Passa a haver dois ecossistemas (Node e Python) no repositório.
