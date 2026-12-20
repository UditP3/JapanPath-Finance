import type {
  User,
  RegisterRequest,
  TokenResponse,
} from '../types/auth'

const API_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

const TOKEN_KEY = 'japanpath_access_token'

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json()
    return data.detail || 'Something went wrong. Please try again.'
  } catch {
    return 'Unable to connect to the server.'
  }
}

export async function registerUser(
  userData: RegisterRequest,
): Promise<User> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  return response.json()
}

export async function loginUser(
  email: string,
  password: string,
): Promise<User> {
  const formData = new URLSearchParams()

  formData.append('username', email)
  formData.append('password', password)

  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  const data: TokenResponse = await response.json()

  sessionStorage.setItem(TOKEN_KEY, data.access_token)

  return getCurrentUser()
}

export async function getCurrentUser(): Promise<User> {
  const token = sessionStorage.getItem(TOKEN_KEY)

  if (!token) {
    throw new Error('No active login session.')
  }

  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    sessionStorage.removeItem(TOKEN_KEY)
    throw new Error('Your session has expired. Please log in again.')
  }

  return response.json()
}

export function logoutUser(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}