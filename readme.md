# GRI Score — Análise de relatórios ESG e detecção de greenwashing

Ferramenta que analisa relatórios de sustentabilidade (padrão GRI). Um agente de IA atribui notas de 0 a 5 em sete critérios de risco de **greenwashing**, justifica cada nota, recomenda melhorias e responde perguntas sobre o relatório num chat.

> 🚧 **Em modernização.** O app atual (Streamlit + LangGraph + OpenAI) está sendo reescrito como **Vue 3 (Firebase Hosting) + API FastAPI (Cloud Run) + Firebase + Claude Agent SDK**. Veja o [roadmap](docs/07-roadmap.md).

## Documentação

| Documento | Conteúdo |
|---|---|
| [Visão geral](docs/00-visao-geral.md) | Propósito, funcionalidades, critérios |
| [Arquitetura atual](docs/01-arquitetura-atual.md) | Como o legado funciona e suas limitações |
| [Arquitetura alvo](docs/02-arquitetura-alvo.md) | Componentes, segurança, ambiente local |
| [Modelo de dados](docs/03-modelo-de-dados.md) | Firestore, Storage, regras |
| [API](docs/04-api.md) | Contrato dos endpoints |
| [Agentes](docs/05-agentes.md) | Prompts, ferramentas, saída estruturada |
| [Design system](docs/06-design-system.md) | Cores, tipografia, componentes |
| [Roadmap](docs/07-roadmap.md) | Fases, status e critérios de aceite |
| [ADRs](docs/adr/) | Decisões de arquitetura |

## Executar o app legado (Streamlit)

Requer Python 3.11+.

```bash
cd legacy
python -m venv myenv && source myenv/bin/activate
pip install -r requirements.txt
export OPEN_API_KEY=<sua_chave_openai>   # o código lê OPEN_API_KEY
mkdir -p data/stage data/processed
streamlit run app.py                      # http://localhost:8501
```

## Executar a nova stack

Pré-requisitos: Python 3.12 com [uv](https://docs.astral.sh/uv/), Node 20+ e Java 21+ (emuladores Firebase).

```bash
make install   # dependências da API (uv) e do web (npm)
make dev       # emuladores Firebase (UI :4000) + API (:8080) + Vite (:5173)
make lint      # ruff + vue-tsc
make test      # pytest + vitest
```

Estrutura: `api/` (FastAPI), `web/` (Vue 3), `legacy/` (Streamlit antigo), `docs/`.

## Tecnologias (alvo)

Vue 3 · Vite · TypeScript · Tailwind · Firebase (Hosting, Auth, Firestore, Storage) · FastAPI · Cloud Run · Vertex AI (embeddings) · Claude Agent SDK.

---

## **Licensing**  

This software is licensed under the following terms:  

### **1. Personal and Educational Use**  
You may use, modify, and run this software **only for personal or educational purposes, free of charge**, as long as the copyright notice and license terms remain included.  

### **2. Commercial Use**  
Any commercial use of this software **requires the purchase of a commercial license**. Examples of commercial use include:  
- Integration into products or services that are sold or licensed.  
- Use within for-profit organizations.  
- Any revenue-generating activities.  

#### How to Obtain a Commercial License  
Contact us via email at [micaelle.osouza@gmail.com] for licensing details.  

### **3. Restrictions**  
- You may not sublicense, sell, or redistribute this software without written authorization.  
- You may not remove or modify this license notice in any version of the software.  

---  

## Contribuindo

1. Leia a [constituição](.specify/memory/constitution.md) e o [roadmap](docs/07-roadmap.md).
2. Crie uma branch por fase ou funcionalidade: `git checkout -b minha-feature`.
3. Garanta lint e testes verdes e atualize `docs/` quando mudar arquitetura, API, dados ou agentes.
4. Abra um Pull Request.

## Contato

- **GitHub**: [Micaelle Souza](https://github.com/micaelleos)
- **E-mail**: micaelle.osouza@gmail.com
