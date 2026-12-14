# Arquitetura atual (legado Streamlit)

> Retrato do sistema antes da modernização. Serve de referência para a migração; não descreve o estado desejado.

## Stack

- **UI e servidor**: Streamlit (`app.py`, `page/*.py`), tema em `.streamlit/config.toml`.
- **LLM**: OpenAI `gpt-4o` via LangChain (`langchain_openai.ChatOpenAI`).
- **Orquestração de agentes**: LangGraph.
- **Embeddings**: OpenAI `text-embedding-3-large`.
- **Vector store**: `InMemoryVectorStore` do LangChain (Chroma está importado, mas comentado).
- **PDF**: `PyPDFLoader` (pypdf).
- Variável de ambiente: `OPEN_API_KEY` (o README diz `OPENAI_API_KEY`, o que é inconsistente).

## Mapa de módulos

| Arquivo | Responsabilidade |
|---|---|
| `app.py` | Navegação entre páginas; limpa `data/stage` e `data/processed` na primeira execução. |
| `page/upload_page.py` | Salva o PDF em `data/stage/` e dispara a indexação numa thread. |
| `page/analysis_page.py` | Recebe o intervalo de páginas, roda `GreenAgent.analizer_page` numa thread e mostra critérios e histórico. |
| `page/score_page.py` | Gráfico Plotly com a média das notas por critério. |
| `page/chat_page.py` | Chat com `Bot` e streaming simulado (palavra por palavra). |
| `page/about_page.py`, `gri_page.py`, `criterios_page.py` | Conteúdo estático. |
| `src/scripts/chat/document_loader.py` | Chunking pai (2000 tokens) / filho (400 chars), vector store e a ferramenta `custom_retriver`. |
| `src/scripts/chat/chat_rag.py` | `Bot`: agente ReAct (`create_react_agent`) com `MemorySaver`. |
| `src/scripts/chat/tools.py` | Ferramenta `status_da_aplicacao`, que lê o status global de documentos e análises. |
| `src/scripts/chat/prompt.py` | System prompt do chat e a saudação. |
| `src/scripts/analysis/analiser.py` | `GreenAgent`: grafo `agent → tools → agent → respond`, com saída estruturada `Criterios`. |
| `src/scripts/analysis/prompt.py` | Prompt de análise (raciocínio pergunta/pensamento/ação) e prompt de estruturação. |
| `src/scripts/analysis/criteria.py` | Texto dos 7 critérios. `criteria.json` está vazio. |
| `src/scripts/status_application.py` | Status global em `st.cache_resource`. |

## Fluxos

```mermaid
sequenceDiagram
  participant U as Usuário
  participant S as Streamlit
  participant V as VectorStore (memória)
  participant G as GreenAgent (LangGraph)
  participant O as OpenAI
  U->>S: upload PDF
  S->>S: grava em data/stage
  S->>V: chunks pai/filho + embeddings
  U->>S: análise páginas X–Y
  loop cada trecho "pai" no intervalo
    S->>G: trecho
    G->>O: prompt + ferramenta custom_retriver
    G->>V: busca MMR (filhos → pais)
    G->>O: estrutura saída (Criterios)
  end
  S-->>U: notas, justificativas e histórico
```

## Limitações e dívidas técnicas

1. **Sem persistência**: o vector store e os resultados ficam em memória. Um restart apaga tudo.
2. **Sem isolamento entre usuários**: o status é global (`st.cache_resource`) e o chat usa um `thread_id` fixo, `"def234"`, compartilhado por todos.
3. **Concorrência frágil**: threads dentro do Streamlit fazem polling com `while ... time.sleep(7)`, e o `session_state` é alterado a partir de outra thread.
4. **Acoplamento**: UI, regra de negócio e LLM estão no mesmo processo. Não há API.
5. **Sem testes** e sem CI.
6. **Bugs conhecidos**:
   - `docx` é reutilizado de forma confusa em `analizer_page`.
   - `args=(files_name)` em `upload_page.py` não é uma tupla.
   - O Makefile tem o typo `mkdinr`.
   - Há `__pycache__` versionado.
7. **README desatualizado**: cita `.env.example`, Chroma e `data/`, que não existem ou não são usados.
8. **Custo exibido cru**: o objeto de callback da OpenAI aparece direto na tela.

O que é reaproveitado na migração está na seção 5 do roadmap ([07-roadmap.md](07-roadmap.md)).
