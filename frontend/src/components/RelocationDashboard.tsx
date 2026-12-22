
import { useEffect, useState } from "react";

import {
  analyseRelocationPlan,
  calculateRelocation,
  createRelocationPlan,
  deleteRelocationPlan,
  getRelocationPlans,
  updateRelocationPlan,
} from "../services/relocationApi";

import {
  CURRENCIES,
  type HomeCurrency,
  type RelocationAnalysis,
  type RelocationPlan,
  type RelocationPlanInput,
} from "../types/relocation";

const initialForm: RelocationPlanInput = {
  name: "My Japan Relocation Plan",
  home_currency: "INR",
  current_savings: 500000,
  initial_relocation_costs_jpy: 500000,
  monthly_living_expenses_jpy: 180000,
  monthly_take_home_salary_jpy: 300000,
};

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-slate-100 outline-none placeholder:text-slate-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-300";

function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function MetricCard({
  label,
  value,
  description,
  negative = false,
}: {
  label: string;
  value: string;
  description?: string;
  negative?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p
        className={`mt-2 text-2xl font-bold ${
          negative ? "text-red-400" : "text-slate-100"
        }`}
      >
        {value}
      </p>
      {description && (
        <p className="mt-2 text-xs text-slate-500">{description}</p>
      )}
    </div>
  );
}

export default function RelocationDashboard() {
  const [form, setForm] = useState<RelocationPlanInput>(initialForm);
  const [plans, setPlans] = useState<RelocationPlan[]>([]);
  const [analysis, setAnalysis] = useState<RelocationAnalysis | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    setLoading(true);
    setError("");

    try {
      const data = await getRelocationPlans();
      setPlans(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load saved plans."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField<K extends keyof RelocationPlanInput>(
    field: K,
    value: RelocationPlanInput[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function validateForm(): boolean {
    if (!form.name.trim()) {
      setError("Please enter a plan name.");
      return false;
    }

    if (
      !Number.isFinite(form.current_savings) ||
      form.current_savings < 0 ||
      !Number.isFinite(form.initial_relocation_costs_jpy) ||
      form.initial_relocation_costs_jpy < 0 ||
      !Number.isFinite(form.monthly_living_expenses_jpy) ||
      form.monthly_living_expenses_jpy <= 0 ||
      !Number.isFinite(form.monthly_take_home_salary_jpy) ||
      form.monthly_take_home_salary_jpy < 0
    ) {
      setError(
        "Please enter valid non-negative financial amounts. Monthly expenses must be greater than zero."
      );
      return false;
    }

    return true;
  }

  async function handleCalculate() {
    if (!validateForm()) return;

    setCalculating(true);
    setError("");
    setSuccess("");

    try {
      const result = await calculateRelocation({
        home_currency: form.home_currency,
        current_savings: form.current_savings,
        initial_relocation_costs_jpy:
          form.initial_relocation_costs_jpy,
        monthly_living_expenses_jpy:
          form.monthly_living_expenses_jpy,
        monthly_take_home_salary_jpy:
          form.monthly_take_home_salary_jpy,
      });

      setAnalysis(result);
      setSelectedPlanId(null);
      setSuccess("Financial projection calculated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Calculation failed."
      );
    } finally {
      setCalculating(false);
    }
  }

  async function handleSave() {
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        await updateRelocationPlan(editingId, form);
        setSuccess("Relocation plan updated successfully.");
      } else {
        await createRelocationPlan(form);
        setSuccess("Relocation plan saved successfully.");
      }

      setEditingId(null);
      await loadPlans();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save plan."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyse(plan: RelocationPlan) {
    setCalculating(true);
    setError("");
    setSuccess("");

    try {
      const result = await analyseRelocationPlan(plan.id);
      setAnalysis(result);
      setSelectedPlanId(plan.id);

      setForm({
        name: plan.name,
        home_currency: plan.home_currency,
        current_savings: plan.current_savings,
        initial_relocation_costs_jpy:
          plan.initial_relocation_costs_jpy,
        monthly_living_expenses_jpy:
          plan.monthly_living_expenses_jpy,
        monthly_take_home_salary_jpy:
          plan.monthly_take_home_salary_jpy,
      });

      setEditingId(plan.id);
      setSuccess(`Analysis loaded for "${plan.name}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to analyse plan."
      );
    } finally {
      setCalculating(false);
    }
  }

  function handleEdit(plan: RelocationPlan) {
    setForm({
      name: plan.name,
      home_currency: plan.home_currency,
      current_savings: plan.current_savings,
      initial_relocation_costs_jpy:
        plan.initial_relocation_costs_jpy,
      monthly_living_expenses_jpy:
        plan.monthly_living_expenses_jpy,
      monthly_take_home_salary_jpy:
        plan.monthly_take_home_salary_jpy,
    });

    setEditingId(plan.id);
    setAnalysis(null);
    setSelectedPlanId(null);
    setError("");
    setSuccess(`Editing "${plan.name}".`);
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this relocation plan?")) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await deleteRelocationPlan(id);
      setPlans((previous) => previous.filter((plan) => plan.id !== id));

      if (selectedPlanId === id) {
        setAnalysis(null);
        setSelectedPlanId(null);
      }

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      setSuccess("Relocation plan deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete plan."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleNewPlan() {
    setForm(initialForm);
    setEditingId(null);
    setAnalysis(null);
    setSelectedPlanId(null);
    setError("");
    setSuccess("");
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
          Module 4
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-100">
          Relocation Currency Planning
        </h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Understand how your savings, relocation costs and monthly income
          translate into your financial life in Japan.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {success}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="h-fit rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-100">
              Your relocation details
            </h2>
            <button
              type="button"
              onClick={handleNewPlan}
              className="text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              New plan
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Plan name</label>
              <input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Tokyo Relocation Plan"
              />
            </div>

            <div>
              <label className={labelClass}>Home currency</label>
              <select
                value={form.home_currency}
                onChange={(e) =>
                  updateField("home_currency", e.target.value as HomeCurrency)
                }
                className={inputClass}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.flag} {currency.name} ({currency.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Current savings ({form.home_currency})
              </label>
              <input
                type="number"
                min="0"
                value={form.current_savings}
                onChange={(e) =>
                  updateField("current_savings", Number(e.target.value))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Initial relocation costs (JPY)
              </label>
              <input
                type="number"
                min="0"
                value={form.initial_relocation_costs_jpy}
                onChange={(e) =>
                  updateField(
                    "initial_relocation_costs_jpy",
                    Number(e.target.value)
                  )
                }
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-500">
                Include flights, initial accommodation, deposits, moving costs
                and other one-time expenses.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Monthly living expenses (JPY)
              </label>
              <input
                type="number"
                min="1"
                value={form.monthly_living_expenses_jpy}
                onChange={(e) =>
                  updateField(
                    "monthly_living_expenses_jpy",
                    Number(e.target.value)
                  )
                }
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-500">
                Manually editable. We'll connect this to the city estimates
                from Module 2 next.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Expected monthly take-home salary (JPY)
              </label>
              <input
                type="number"
                min="0"
                value={form.monthly_take_home_salary_jpy}
                onChange={(e) =>
                  updateField(
                    "monthly_take_home_salary_jpy",
                    Number(e.target.value)
                  )
                }
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleCalculate}
                disabled={calculating || loading}
                className="flex-1 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {calculating ? "Calculating..." : "Calculate finances"}
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={loading || calculating}
                className="flex-1 rounded-lg border border-blue-500 px-5 py-3 font-semibold text-blue-400 transition hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Saving..."
                  : editingId !== null
                    ? "Update plan"
                    : "Save plan"}
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">
              Financial projection
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {analysis
                ? `Exchange rate: 1 ${analysis.home_currency} = ${analysis.exchange_rate.toFixed(4)} JPY`
                : "Calculate your finances to see the results here."}
            </p>
            {analysis?.rate_date && (
              <p className="mt-1 text-xs text-slate-500">
                Rate date: {analysis.rate_date} · {analysis.provider}
              </p>
            )}
          </div>

          {analysis ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <MetricCard
                  label="Savings converted to JPY"
                  value={formatMoney(analysis.savings_in_jpy, "JPY")}
                />
                <MetricCard
                  label="Relocation costs"
                  value={formatMoney(
                    analysis.initial_relocation_costs_home_currency,
                    analysis.home_currency
                  )}
                  description={formatMoney(
                    analysis.initial_relocation_costs_jpy,
                    "JPY"
                  )}
                />
                <MetricCard
                  label="Remaining savings"
                  value={formatMoney(analysis.remaining_savings_jpy, "JPY")}
                  description={formatMoney(
                    analysis.remaining_savings_home_currency,
                    analysis.home_currency
                  )}
                  negative={analysis.remaining_savings_jpy < 0}
                />
                <MetricCard
                  label="Financial buffer"
                  value={`${analysis.financial_buffer_months.toFixed(2)} months`}
                  description="Coverage assuming no income"
                />
                <MetricCard
                  label="Monthly living expenses"
                  value={formatMoney(
                    analysis.monthly_living_expenses_jpy,
                    "JPY"
                  )}
                />
                <MetricCard
                  label="Monthly surplus / deficit"
                  value={formatMoney(
                    analysis.monthly_surplus_or_deficit_jpy,
                    "JPY"
                  )}
                  negative={analysis.monthly_surplus_or_deficit_jpy < 0}
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#111c30] p-5">
                <h3 className="font-semibold text-slate-100">
                  Financial assumptions
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-400">
                  {analysis.assumptions.map((assumption, index) => (
                    <li key={index}>{assumption}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#111c30] p-8 text-center">
              <div>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl text-blue-400">
                  ¥
                </div>
                <p className="font-medium text-slate-200">
                  No projection yet
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Enter your details and select Calculate finances to view
                  your estimated financial position in Japan.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">
              Saved relocation plans
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your saved financial scenarios.
            </p>
          </div>
          <button
            type="button"
            onClick={loadPlans}
            disabled={loading}
            className="text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            Refresh
          </button>
        </div>

        {plans.length === 0 ? (
          <p className="rounded-lg bg-slate-900 p-6 text-center text-sm text-slate-400">
            {loading
              ? "Loading plans..."
              : "You haven't saved any relocation plans yet."}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-xl border border-slate-700 bg-slate-900/60 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-100">
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {plan.home_currency} · Updated{" "}
                      {new Date(plan.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  {selectedPlanId === plan.id && (
                    <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-300">
                      Selected
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1 text-sm text-slate-400">
                  <p>
                    Savings: {plan.current_savings.toLocaleString()}{" "}
                    {plan.home_currency}
                  </p>
                  <p>
                    Relocation costs:{" "}
                    {formatMoney(plan.initial_relocation_costs_jpy, "JPY")}
                  </p>
                  <p>
                    Monthly expenses:{" "}
                    {formatMoney(plan.monthly_living_expenses_jpy, "JPY")}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleAnalyse(plan)}
                    disabled={calculating}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                  >
                    Analyse
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(plan)}
                    className="rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(plan.id)}
                    disabled={loading}
                    className="rounded-lg border border-red-500/40 px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        JapanPath Finance · Currency conversions use reference exchange rates.
        Financial projections are estimates, not financial advice.
      </footer>
    </main>
  );
}
