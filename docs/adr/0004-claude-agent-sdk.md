# ADR 0004 — Claude Agent SDK no lugar de LangGraph/OpenAI

- **Status**: Aceito
- **Data**: 2026-12-14

## Contexto
Os agentes atuais usam LangGraph + LangChain + `gpt-4o`. Há muito código de orquestração (grafo, ToolNode, nó de estruturação) para um padrão simples: um LLM com ferramentas em loop.

## Decisão
Migrar para o **Claude Agent SDK** (`claude-agent-sdk`, Python), modelo `claude-opus-5-5`:
- As ferramentas próprias ficam num servidor MCP in-process (`create_sdk_mcp_server` + `@tool`).
- As ferramentas embutidas do SDK ficam desabilitadas (`allowed_tools` restrito).
- A saída estruturada da análise vem da ferramenta `submit_evaluation`, validada com Pydantic.
- O histórico do chat fica no Firestore (as sessões do SDK são locais e não servem num serviço stateless).

## Consequências
- ✅ Remove LangChain, LangGraph e OpenAI. O loop de ferramentas e o gerenciamento de contexto vêm prontos.
- ✅ Contexto de 1M tokens permite ler seções longas do relatório.
- ⚠️ O SDK roda o runtime do Claude Code como subprocesso. A imagem Docker precisa incluí-lo (a confirmar na fase 3).
- ⚠️ Sem embeddings próprios da Anthropic, a busca semântica usa o Vertex AI ([ADR 0005](0005-busca-hibrida.md)).
