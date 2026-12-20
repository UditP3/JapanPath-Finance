import type {
  SalaryCalculationRequest,
  SalaryCalculationResponse,
} from '../types/salary'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export async function calculateSalary(
  data: SalaryCalculationRequest,
): Promise<SalaryCalculationResponse> {
  const response = await fetch(`${API_BASE_URL}/salary/calculate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)

    const message =
      errorData?.detail || `Request failed with status ${response.status}`

    throw new Error(
      typeof message === 'string'
        ? message
        : 'Please check your salary details and try again.',
    )
  }

  return response.json()
}
