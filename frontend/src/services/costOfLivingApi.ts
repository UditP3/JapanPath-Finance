import type { CityCost } from '../types/costOfLiving'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export async function getCityCosts(): Promise<CityCost[]> {
  const response = await fetch(`${API_BASE_URL}/cost-of-living/cities`)

  if (!response.ok) {
    throw new Error(`Unable to load city data (${response.status})`)
  }

  return response.json()
}
