import { describe, expect, it } from 'vitest'
import { averageByCriterion, riskLevel } from './score'

describe('riskLevel', () => {
  it('classifica pelos limiares 4 e 2,5', () => {
    expect(riskLevel(5)).toBe('low')
    expect(riskLevel(4)).toBe('low')
    expect(riskLevel(3.99)).toBe('moderate')
    expect(riskLevel(2.5)).toBe('moderate')
    expect(riskLevel(2.49)).toBe('high')
    expect(riskLevel(0)).toBe('high')
  })
})

describe('averageByCriterion', () => {
  it('calcula a média de cada critério entre páginas', () => {
    const avg = averageByCriterion([
      [{ criterion: 'balance', score: 2 }, { criterion: 'real_impact', score: 5 }],
      [{ criterion: 'balance', score: 4 }],
    ])
    expect(avg).toEqual({ balance: 3, real_impact: 5 })
  })

  it('retorna objeto vazio sem itens', () => {
    expect(averageByCriterion([])).toEqual({})
  })
})
