# Arquitetura alvo

Princípio: **o mais simples que resolve**. São três peças com responsabilidades claras e nenhum serviço a mais do que o necessário.

```mermaid
flowchart LR
  subgraph Firebase
    H[Hosting<br/>SPA Vue 3]
    A[Auth<br/>Google]
    F[(Firestore)]
    S[(Storage<br/>PDFs)]
  end
  subgraph GCP
    R[Cloud Run<br/>API FastAPI]
    V[Vertex AI<br/>Embeddings]
    SM[Secret Manager]
  end
  C[Claude API<br/>claude-opus-5-5]

  H -- login --> A
  H -- leitura em tempo real<br/>(regras por uid) --> F
  H -- /api/** + ID token --> R
  R --> F
  R --> S
  R --> V
  R -- Claude Agent SDK --> C
  SM -. ANTHROPIC_API_KEY .-> R
```

## Componentes

### Frontend — `web/`
- Vue 3, Vite, TypeScript, Vue Router, Pinia e Firebase JS SDK.
- Tailwind CSS com os tokens de [06-design-system.md](06-design-system.md). Gráficos com ECharts.
- **Leitura** de relatórios, status, análises e mensagens: direto do Firestore com `onSnapshot`. Isso dá tempo real sem polling, e as regras de segurança limitam cada usuário ao próprio `uid`.
- **Escrita e ações**: sempre pela API, com `Authorization: Bearer <Firebase ID token>`.
- Hospedagem no Firebase Hosting, com rewrite `/api/**` → Cloud Run (mesmo domínio, sem CORS em produção). Serviço `gri-score-api`, região `southamerica-east1` (ajustável em `firebase.json`). Em dev, o Vite faz proxy de `/api` para `localhost:8080`.

### Backend — `api/`
- Python 3.12, FastAPI, `firebase-admin`, `pypdf`, `google-genai` (embeddings no Vertex) e `claude-agent-sdk`.
- Sem estado em memória: tudo vai para o Firestore ou o Storage.
- Trabalho longo (indexação e análise) roda em `BackgroundTasks` do FastAPI. O Cloud Run fica com **CPU sempre alocada** (`--no-cpu-throttling`) para a tarefa continuar depois da resposta 202.
- Contrato em [04-api.md](04-api.md).

### Dados — Firebase
- **Firestore**: relatórios, páginas, chunks com embeddings (busca vetorial nativa), análises e chats. Esquema em [03-modelo-de-dados.md](03-modelo-de-dados.md).
- **Storage**: PDF original em `users/{uid}/reports/{reportId}.pdf`.
- **Auth**: provedor Google.

### Camada de IA
- **Claude Agent SDK** com dois agentes, análise e chat, e ferramentas próprias expostas por um servidor MCP *in-process*. As ferramentas embutidas (Bash, Write etc.) ficam desabilitadas. Detalhes em [05-agentes.md](05-agentes.md).
- **Busca híbrida** no relatório: semântica (Vertex AI + Firestore vector search) e por palavra-chave. Ver [ADR 0005](adr/0005-busca-hibrida.md).

## Segurança

- A API valida o ID token Firebase em toda rota, exceto `/health` e `/criteria`. Todo acesso a dados usa o `uid` do token.
- Regras do Firestore: o cliente **só lê** `users/{uid}/**` do próprio `uid`; escrita apenas pela API (Admin SDK).
- Regras do Storage: nenhum acesso direto do cliente.
- Segredos no Secret Manager. Nada de `.env` versionado.
- Limites de uso: PDF ≤ 30 MB e ≤ 400 páginas; análise de até 30 páginas por execução.

## Ambiente local

- `make dev` sobe os emuladores Firebase (Auth, Firestore, Storage), a API (`uvicorn --reload`) e o Vite.
- Os testes usam uma implementação falsa de `ReportIndex` (busca) e um agente simulado. Não dependem de Vertex nem de Claude.

## Evolução

- **Cloud Tasks para análises** (fase 8 do roadmap, [ADR 0006](adr/0006-cloud-tasks.md)): a análise de cada trecho vira uma task numa fila, com retry, rate limit e concorrência controlados. A função `analyze_item` já nasce idempotente para que essa troca não exija reescrita.
