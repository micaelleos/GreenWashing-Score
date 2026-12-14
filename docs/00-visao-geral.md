# Visão geral — GRI Score

## Propósito

O **GRI Score** analisa relatórios de sustentabilidade (ESG) no padrão GRI e aponta sinais de **greenwashing**: linguagem vaga, dados não verificáveis, destaque desproporcional a iniciativas pequenas, ausência de desafios etc. Para cada trecho analisado, um agente de IA atribui notas de 0 a 5 em sete critérios, justifica cada nota e recomenda melhorias.

## Público

- Times de sustentabilidade que redigem relatórios e querem revisá-los antes da publicação.
- Analistas, investidores e auditores que avaliam a credibilidade de relatórios de terceiros.
- Estudantes e pesquisadores de ESG.

## Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Upload de relatório | PDF do relatório ESG; o texto é extraído por página e indexado para busca. |
| Análise por critérios | O usuário escolhe um intervalo de páginas; o agente avalia cada página nos 7 critérios, pesquisando outras partes do relatório para confirmar ou contestar as afirmações. |
| Dashboard | Média das notas por critério, score geral e nível de risco de greenwashing. |
| Chat com assistente ESG | Perguntas livres sobre o relatório e sobre as análises já feitas, com citação da página de origem. |
| Conteúdo de apoio | Páginas "Critérios de Análise", "Padrão GRI" e "Sobre". |

## Critérios de avaliação (nota 0–5, maior = melhor)

1. **Verificabilidade dos Dados** — dados auditáveis, mensuráveis, com fontes e metodologia claras.
2. **Transparência Narrativa** — explicações detalhadas, sem omissões relevantes ou linguagem vaga.
3. **Consistência com Operações Principais** — práticas refletem a atividade central da empresa.
4. **Equilíbrio entre Avanços e Desafios** — reconhece limitações, não só sucessos.
5. **Uso de Certificações e Métricas** — certificações legítimas; indicadores alinhados ao GRI.
6. **Evidências de Impacto Real** — impacto demonstrado, sem promessas vagas.
7. **Clareza e Precisão da Linguagem** — evita termos genéricos ("100% sustentável") sem evidência.

A fonte única dos critérios no código novo será `api/app/criteria.py` (ver [05-agentes.md](05-agentes.md)).

## Documentos relacionados

- [01 — Arquitetura atual](01-arquitetura-atual.md)
- [02 — Arquitetura alvo](02-arquitetura-alvo.md)
- [03 — Modelo de dados](03-modelo-de-dados.md)
- [04 — API](04-api.md)
- [05 — Agentes](05-agentes.md)
- [06 — Design system](06-design-system.md)
- [07 — Roadmap](07-roadmap.md)
- [Decisões de arquitetura (ADRs)](adr/)
