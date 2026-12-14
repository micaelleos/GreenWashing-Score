export interface Criterion {
  id: string
  name: string
  description: string
}

const BASE = '/api'

export async function fetchCriteria(): Promise<Criterion[]> {
  const res = await fetch(`${BASE}/criteria`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
