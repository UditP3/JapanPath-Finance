import { getAccessToken } from './authApi'
import type {
  Scenario,
  ScenarioInput,
  ScenarioAnalysis,
} from '../types/scenario'

const API_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

async function scenarioRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken()

  if (!token) {
    throw new Error('Please log in to continue.')
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  if (!response.ok) {
    let message = 'Something went wrong.'

    try {
      const data = await response.json()
      message = data.detail || message
    } catch {
      // Keep the default error message.
    }

    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

export function getScenarios(): Promise<Scenario[]> {
  return scenarioRequest<Scenario[]>('/scenarios/')
}

export function createScenario(
  data: ScenarioInput,
): Promise<Scenario> {
  return scenarioRequest<Scenario>('/scenarios/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateScenario(
  id: number,
  data: ScenarioInput,
): Promise<Scenario> {
  return scenarioRequest<Scenario>(`/scenarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteScenario(id: number): Promise<void> {
  return scenarioRequest<void>(`/scenarios/${id}`, {
    method: 'DELETE',
  })
}

export function analyseScenario(
  id: number,
): Promise<ScenarioAnalysis> {
  return scenarioRequest<ScenarioAnalysis>(
    `/scenarios/${id}/analysis`,
  )
}