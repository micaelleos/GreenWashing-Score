# Modelo de dados (Firestore + Storage)

Todos os dados ficam sob o usuário dono: `users/{uid}/...`. Campos usam camelCase. Datas são `Timestamp`.

```
users/{uid}
  reports/{reportId}
    pages/{pageNumber}          # id = número da página, sem zeros à esquerda ("1", "2", ...)
    chunks/{chunkId}
    analyses/{analysisId}
      items/{pageNumber}
    chats/{chatId}
      messages/{messageId}
```

## `reports/{reportId}`
| Campo | Tipo | Descrição |
|---|---|---|
| `name` | string | Nome original do arquivo. |
| `storagePath` | string | `users/{uid}/reports/{reportId}.pdf` |
| `pageCount` | number | Total de páginas. |
| `status` | string | `processing` \| `ready` \| `error` |
| `error` | string? | Mensagem amigável se `status = error`. |
| `createdAt` | timestamp | |

## `pages/{pageNumber}`
| Campo | Tipo | Descrição |
|---|---|---|
| `number` | number | 1-based. |
| `text` | string | Texto extraído. |
| `normalized` | string | Minúsculas, sem acentos e com espaços colapsados, para `find_exact_term`. |

## `chunks/{chunkId}`
| Campo | Tipo | Descrição |
|---|---|---|
| `page` | number | Página de origem. |
| `index` | number | Ordem do chunk no documento. |
| `text` | string | ~500 tokens, com sobreposição de ~80. |
| `embedding` | vector(768) | Vertex AI `gemini-embedding-001`, `RETRIEVAL_DOCUMENT`. |

Índice vetorial, criado uma única vez por projeto:

```bash
gcloud firestore indexes composite create \
  --collection-group=chunks --query-scope=COLLECTION \
  --field-config=field-path=embedding,vector-config='{"dimension":"768","flat":"{}"}'
```

## `analyses/{analysisId}`
| Campo | Tipo | Descrição |
|---|---|---|
| `startPage`, `endPage` | number | Intervalo pedido. |
| `status` | string | `queued` \| `running` \| `completed` \| `error` |
| `totalItems`, `doneItems` | number | Progresso. |
| `averages` | map<string, number> | Média por critério (preenchida ao concluir). |
| `overallScore` | number | Média das médias (0–5). |
| `riskLevel` | string | `low` (≥ 4), `moderate` (≥ 2,5) ou `high` (< 2,5). |
| `usage` | map | `inputTokens`, `outputTokens`, `costUsd`. |
| `createdAt`, `completedAt` | timestamp | |

## `items/{pageNumber}` (resultado por página)
| Campo | Tipo | Descrição |
|---|---|---|
| `page` | number | |
| `excerpt` | string | Texto da página analisada. |
| `status` | string | `done` \| `skipped` (página com menos de 500 caracteres) \| `error` |
| `criteria` | array<map> | `{criterion, score (0–5), justification, recommendation}` |
| `trace` | array<map> | Passos do agente: `{type: "text"|"tool_call"|"tool_result", name?, content}`. Mostrado como "Histórico de pesquisa". |

A página é a unidade de análise: o id do item é o número da página. Isso torna `analyze_item` idempotente, porque reprocessar sobrescreve o mesmo documento.

## `chats/{chatId}` e `messages/{messageId}`
| Campo | Tipo | Descrição |
|---|---|---|
| `chats.title` | string | Primeira pergunta, truncada. |
| `chats.createdAt` | timestamp | |
| `messages.role` | string | `user` \| `assistant` |
| `messages.content` | string | Markdown. |
| `messages.sources` | array<number>? | Páginas citadas. |
| `messages.createdAt` | timestamp | |

## Storage
- `users/{uid}/reports/{reportId}.pdf`, gravado só pela API.

## Regras de segurança (resumo)

```
// firestore.rules
match /users/{uid}/{document=**} {
  allow read: if request.auth != null && request.auth.uid == uid;
  allow write: if false;   // somente a API (Admin SDK)
}
```

```
// storage.rules
match /{allPaths=**} { allow read, write: if false; }
```

## Exclusão
`DELETE /reports/{id}` remove o PDF e o documento do relatório com todas as subcoleções (`recursive_delete` do Admin SDK).
