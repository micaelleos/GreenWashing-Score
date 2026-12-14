"""Fonte única dos critérios de avaliação de greenwashing (nota 0–5, maior = melhor)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Criterion:
    id: str
    name: str
    description: str


CRITERIA: tuple[Criterion, ...] = (
    Criterion(
        "verifiability",
        "Verificabilidade dos Dados",
        "Os dados apresentados são auditáveis, mensuráveis e têm fontes claras? "
        "Há transparência sobre os métodos utilizados para coletar e calcular esses dados?",
    ),
    Criterion(
        "narrative_transparency",
        "Transparência Narrativa",
        "As explicações sobre as práticas ou resultados são detalhadas? "
        "Evita omissões significativas ou linguagem vaga?",
    ),
    Criterion(
        "core_consistency",
        "Consistência com Operações Principais",
        "As práticas sustentáveis descritas refletem as atividades centrais da empresa? "
        "Evita destacar iniciativas menores para desviar atenção dos impactos significativos?",
    ),
    Criterion(
        "balance",
        "Equilíbrio entre Avanços e Desafios",
        "O texto reconhece desafios, limitações ou áreas que ainda precisam de melhorias? "
        "Evita narrativas unilaterais que só mencionam sucessos?",
    ),
    Criterion(
        "certifications_metrics",
        "Uso de Certificações e Métricas",
        "As certificações mencionadas são legítimas e reconhecidas internacionalmente? "
        "As métricas e indicadores utilizados estão alinhados ao padrão GRI?",
    ),
    Criterion(
        "real_impact",
        "Evidências de Impacto Real",
        "As ações sustentáveis descritas demonstram impacto real e significativo? "
        "O texto evita promessas vagas ou irreais?",
    ),
    Criterion(
        "language_clarity",
        "Clareza e Precisão da Linguagem",
        'Evita o uso de termos genéricos ou exagerados, como "100% sustentável" ou '
        '"amigo do meio ambiente", sem evidências concretas?',
    ),
)

CRITERIA_IDS: tuple[str, ...] = tuple(c.id for c in CRITERIA)
