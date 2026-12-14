# Design system

Tom: **limpo, sóbrio, confiável**. O visual ESG vem de verdes profundos e neutros quentes, não de ícones de folhinha. A prioridade é a leitura de dados.

## Cores (tokens Tailwind v4 em `@theme`, arquivo `web/src/style.css`)

| Token | Hex | Uso |
|---|---|---|
| `brand-900` | `#0F3D2E` | Cabeçalho, títulos fortes |
| `brand-700` | `#1E6B52` | Botão primário, links |
| `brand-500` | `#2F8F6B` | Hover, gráficos |
| `brand-100` | `#E6F2EC` | Fundos de destaque, item ativo do menu |
| `sand-50` | `#FAFAF7` | Fundo da aplicação |
| `ink-900` | `#1F2933` | Texto principal |
| `ink-600` | `#52606D` | Texto secundário |
| `line` | `#E4E7EB` | Bordas, divisórias |
| `risk-low` | `#2F8F6B` | Risco baixo (score ≥ 4) |
| `risk-moderate` | `#B7791F` | Risco moderado (2,5 ≤ score < 4) |
| `risk-high` | `#B42318` | Risco alto (score < 2,5) |

Contraste mínimo AA (4,5:1) para texto. As cores de risco sempre aparecem com rótulo textual ("Risco baixo"), nunca só com a cor.

## Tipografia
- **Inter** (400, 500, 600). Números do dashboard com `font-variant-numeric: tabular-nums`.
- Escala: 12 / 14 (base) / 16 / 20 / 24 / 32.

## Espaçamento e forma
- Grade de 4 px. Cards com `p-6`, `rounded-xl`, borda `line` e sombra mínima (`shadow-sm`).
- Largura máxima do conteúdo: 1200 px. Muito espaço em branco.

## Layout
- **Sidebar** fixa à esquerda (logo, Relatórios, Chat, Critérios, Padrão GRI, Sobre) e **topbar** com o relatório selecionado e o avatar do usuário.
- Em telas pequenas, a sidebar vira drawer.

## Componentes-chave

| Componente | Descrição |
|---|---|
| `ScoreGauge` | Score geral 0–5 em número grande, com badge de risco. |
| `RiskBadge` | Pílula com a cor e o rótulo do risco. |
| `CriteriaBarChart` | Barras horizontais com a média por critério e uma linha de referência tracejada em 4 ("Bom"). |
| `CriterionRow` | Nome, nota (0–5 em 5 segmentos) e, ao expandir, justificativa e recomendação. |
| `PageItemCard` | Página analisada: trecho recolhível, lista de `CriterionRow` e "Histórico de pesquisa". |
| `UploadDropzone` | Área de arrastar e soltar, com status (processando / pronto / erro). |
| `ProgressBar` | Progresso da análise (`doneItems/totalItems`). |
| `ChatPanel` | Mensagens em Markdown, citações de página como chips e indicador "pesquisando no relatório…". |
| `EmptyState` | Ilustração neutra e uma ação principal. |

## Voz e conteúdo
- PT-BR, frases curtas e objetivas, sem emojis na interface.
- Falar de "sinais de risco de greenwashing", nunca acusar ("a empresa pratica greenwashing").
- Toda nota mostra a justificativa a um clique.

## Acessibilidade
- Navegação por teclado, foco visível (`ring-brand-500`) e `aria-label` em ícones.
- Gráficos acompanhados de tabela equivalente (alternável).
