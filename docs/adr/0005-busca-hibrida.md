# ADR 0005 — Busca híbrida (semântica + palavra-chave)

- **Status**: Aceito
- **Data**: 2026-12-14

## Contexto
O agente precisa consultar outras partes do relatório para validar afirmações. Colocar o relatório inteiro no contexto é caro e sofre do efeito *lost in the middle*. A busca só por palavra-chave não encontra sinônimos. E a Anthropic não oferece modelo de embeddings.

## Decisão
Três ferramentas sobre a interface `ReportIndex`:
1. `search_report`: semântica, com embeddings **Vertex AI `gemini-embedding-001` (768 dims)** e **Firestore vector search** (COSINE).
2. `find_exact_term`: palavra-chave sobre o texto normalizado das páginas, para números, códigos GRI, siglas e percentuais.
3. `read_pages`: leitura integral de até 10 páginas.

## Por que é a opção mais eficaz e barata
- O custo dominante é o de **tokens do Claude**. Embeddings de um relatório inteiro custam frações de centavo.
- Trechos focados reduzem os tokens lidos por chamada e mitigam o *lost in the middle*.
- A palavra-chave cobre o ponto cego dos embeddings (valores exatos).
- Vertex e Firestore estão no mesmo projeto GCP, com autenticação por service account (sem chave extra).

## Consequências
- ✅ Qualidade de busca semelhante ou superior à atual (MMR pai/filho), com persistência.
- ⚠️ Mais uma API (Vertex AI) e um índice vetorial a criar. Os testes usam `InMemoryReportIndex` e um embedder falso.
