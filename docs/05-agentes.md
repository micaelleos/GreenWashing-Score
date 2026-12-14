# Agentes de IA (Claude Agent SDK)

## Visão geral

| Agente | Substitui | Entrada | Saída |
|---|---|---|---|
| `analysis_agent` | `GreenAgent` (LangGraph, `src/scripts/analysis/analiser.py`) | Texto de uma página do relatório | 7 avaliações `{criterion, score, justification, recommendation}` + trace |
| `chat_agent` | `Bot` (`create_react_agent`, `src/scripts/chat/chat_rag.py`) | Pergunta + histórico recente | Resposta em Markdown com páginas citadas |

- SDK: `claude-agent-sdk` (Python), com `ClaudeAgentOptions`, `create_sdk_mcp_server` e `@tool`.
- Modelo: `claude-opus-5-5`, configurável por `CLAUDE_MODEL`.
- Ferramentas embutidas do SDK (Bash, Read, Write, WebFetch…) **desabilitadas**: `allowed_tools` lista apenas as ferramentas `mcp__report__*` abaixo.
- `max_turns` limitado (análise: 12; chat: 8) para conter custo.
- O uso de tokens e o custo de cada execução são gravados em `analyses.usage`.

## Ferramentas (servidor MCP in-process `report`)

Todas recebem o contexto `(uid, reportId)` por closure, nunca por parâmetro do modelo. Assim o agente não consegue acessar o relatório de outro usuário.

| Ferramenta | Parâmetros | Retorno | Uso |
|---|---|---|---|
| `search_report` | `query: str`, `k: int = 6` | Trechos `{page, text}` por similaridade semântica | Validar afirmações e achar temas correlatos. |
| `find_exact_term` | `term: str` | Páginas com ocorrência + trecho de ±300 caracteres | Números, códigos GRI ("305-1"), siglas, percentuais. |
| `read_pages` | `start: int`, `end: int` (máx. 10) | Texto integral das páginas | Contexto completo quando os trechos não bastam. |
| `submit_evaluation` *(só análise)* | `criteria: list[CriterionScore]` (exatamente 7) | `ok` ou erro de validação | Encerra a análise com saída estruturada. |
| `get_analysis_results` *(só chat)* | `analysisId?: str` | Médias e itens das análises concluídas | Substitui `status_da_aplicacao`. |

Implementação da busca: interface `ReportIndex` (`api/app/search.py`), com as variantes `FirestoreReportIndex` (produção) e `InMemoryReportIndex` (testes).

## Saída estruturada da análise

```python
class CriterionScore(BaseModel):
    criterion: Literal[<7 ids de criteria.py>]
    score: int = Field(ge=0, le=5)
    justification: str
    recommendation: str
```

O agente precisa terminar chamando `submit_evaluation`. A ferramenta valida com Pydantic e, se houver erro, devolve a mensagem para o agente corrigir. Isso substitui o nó `respond` + `with_structured_output` do LangGraph sem uma segunda chamada ao LLM. Se o agente não chamar a ferramenta dentro de `max_turns`, o item fica com `status: error`.

## Prompts

- **Análise**: porta do `template` de `src/scripts/analysis/prompt.py`. O roteiro (ler → planejar pesquisa → pesquisar → avaliar → relatar) e o exemplo continuam. As mudanças são:
  - nomes das ferramentas atualizados;
  - instrução explícita de usar `find_exact_term` para números e códigos;
  - instrução de finalizar com `submit_evaluation`.
- **Chat**: porta do `prompt` de `src/scripts/chat/prompt.py`. Continuam as regras de citar a fonte (documento + página), de fazer consultas iterativas e de consultar análises prontas. A `saudacao` vira mensagem estática do front (não gasta tokens).
- Os critérios são injetados a partir de `api/app/criteria.py` (fonte única: id, nome e descrição).
- O system prompt é estável (sem datas ou ids) para aproveitar o prompt caching.

## Fluxo da análise

```mermaid
sequenceDiagram
  participant API
  participant FS as Firestore
  participant AG as analysis_agent
  participant C as Claude
  API->>FS: analyses/{id} status=running
  loop página p em [start..end]
    API->>AG: analyze_item(uid, reportId, analysisId, p)
    AG->>C: system + texto da página
    C-->>AG: search_report / find_exact_term / read_pages
    AG-->>C: resultados
    C-->>AG: submit_evaluation(criteria)
    AG->>FS: items/{p} + doneItems++
  end
  API->>FS: averages, overallScore, riskLevel, status=completed
```

`analyze_item` é idempotente. É o ponto de entrada que a fila Cloud Tasks chamará na fase 8.

## Histórico do chat

As sessões do Agent SDK são locais ao processo e não servem para o Cloud Run, que é stateless. A API lê as últimas 20 mensagens de `chats/{id}/messages` e as envia como contexto a cada pergunta.

## Mapeamento LangGraph → Agent SDK

| LangGraph | Agent SDK |
|---|---|
| `StateGraph` (`agent` ↔ `tools`) | Loop de ferramentas embutido no SDK |
| `ToolNode` / `@tool` (LangChain) | `@tool` + `create_sdk_mcp_server` |
| Nó `respond` + `with_structured_output` | Ferramenta `submit_evaluation` validada por Pydantic |
| `MemorySaver` / `thread_id` | Histórico no Firestore por `chatId` |
| `get_openai_callback` | `ResultMessage.usage` / `total_cost_usd` |

## Testes

- Ferramentas testadas isoladamente com `InMemoryReportIndex`.
- Agentes testados com um cliente simulado que reproduz uma sequência fixa de chamadas de ferramenta.
- Teste real contra o Claude só com `pytest -m live` e `ANTHROPIC_API_KEY` definido.

## Pontos a confirmar na fase 3

- Se a versão instalada do `claude-agent-sdk` já traz o CLI do Claude Code embutido. Se não trouxer, adicionar Node e o CLI ao `Dockerfile`.
- Os nomes exatos dos campos de uso e custo em `ResultMessage` na versão instalada.
