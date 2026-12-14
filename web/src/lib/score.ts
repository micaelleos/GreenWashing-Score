export type RiskLevel = 'low' | 'moderate' | 'high'

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Risco baixo',
  moderate: 'Risco moderado',
  high: 'Risco alto',
}

/** Nível de risco de greenwashing a partir do score 0–5 (maior = melhor). */
export function riskLevel(score: number): RiskLevel {
  if (score >= 4) return 'low'
  if (score >= 2.5) return 'moderate'
  return 'high'
}

export interface CriterionScore {
  criterion: string
  score: number
}

/** Média por critério a partir dos itens (páginas) analisados. */
export function averageByCriterion(items: CriterionScore[][]): Record<string, number> {
  const sums: Record<string, { total: number; count: number }> = {}
  for (const item of items) {
    for (const { criterion, score } of item) {
      sums[criterion] ??= { total: 0, count: 0 }
      sums[criterion].total += score
      sums[criterion].count += 1
    }
  }
  return Object.fromEntries(
    Object.entries(sums).map(([k, { total, count }]) => [k, total / count]),
  )
}
