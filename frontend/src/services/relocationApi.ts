import { getAccessToken } from "./authApi";

import type {
  RelocationPlan,
  RelocationPlanInput,
  RelocationAnalysis,
  HomeCurrency,
} from "../types/relocation";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.detail ?? `Request failed with status ${response.status}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function getExchangeRate(
  baseCurrency: HomeCurrency,
): Promise<{
  base_currency: string;
  target_currency: string;
  exchange_rate: number;
  rate_date: string | null;
  provider: string;
}> {
  const params = new URLSearchParams({
    base_currency: baseCurrency,
    target_currency: "JPY",
  });

  return apiRequest(`/currency/rate?${params.toString()}`);
}

export function getRelocationPlans(): Promise<RelocationPlan[]> {
  return apiRequest("/relocation/plans/");
}

export function createRelocationPlan(
  plan: RelocationPlanInput,
): Promise<RelocationPlan> {
  return apiRequest("/relocation/plans/", {
    method: "POST",
    body: JSON.stringify(plan),
  });
}

export function updateRelocationPlan(
  id: number,
  plan: RelocationPlanInput,
): Promise<RelocationPlan> {
  return apiRequest(`/relocation/plans/${id}`, {
    method: "PUT",
    body: JSON.stringify(plan),
  });
}

export function deleteRelocationPlan(id: number): Promise<void> {
  return apiRequest(`/relocation/plans/${id}`, {
    method: "DELETE",
  });
}

export function analyseRelocationPlan(
  id: number,
): Promise<RelocationAnalysis> {
  return apiRequest(`/relocation/plans/${id}/analysis`);
}

export function calculateRelocation(
  input: Omit<RelocationPlanInput, "name">,
): Promise<RelocationAnalysis> {
  return apiRequest("/relocation/calculate", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
