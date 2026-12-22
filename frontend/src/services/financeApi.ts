import type {
  Expense,
  ExpenseCreate,
  ExpenseUpdate,
  FinancialSummary,
  Income,
  IncomeUpdate,
} from "../types/finance";

import { getAccessToken } from "./authApi";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function getAuthHeaders() {
  const token = getAccessToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.detail || "Something went wrong.");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function getExpenses(): Promise<Expense[]> {
  const response = await fetch(`${API_BASE_URL}/finance/expenses`, {
    headers: getAuthHeaders(),
  });

  return handleResponse<Expense[]>(response);
}

export async function createExpense(
  data: ExpenseCreate,
): Promise<Expense> {
  const response = await fetch(`${API_BASE_URL}/finance/expenses`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Expense>(response);
}

export async function updateExpense(
  id: number,
  data: ExpenseUpdate,
): Promise<Expense> {
  const response = await fetch(`${API_BASE_URL}/finance/expenses/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Expense>(response);
}

export async function deleteExpense(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/finance/expenses/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  return handleResponse<void>(response);
}

export async function getIncome(): Promise<Income> {
  const response = await fetch(`${API_BASE_URL}/finance/income`, {
    headers: getAuthHeaders(),
  });

  return handleResponse<Income>(response);
}

export async function updateIncome(
  data: IncomeUpdate,
): Promise<Income> {
  const response = await fetch(`${API_BASE_URL}/finance/income`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Income>(response);
}

export async function getFinancialSummary(): Promise<FinancialSummary> {
  const response = await fetch(`${API_BASE_URL}/finance/summary`, {
    headers: getAuthHeaders(),
  });

  return handleResponse<FinancialSummary>(response);
}