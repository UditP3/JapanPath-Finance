import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

import {
  createExpense,
  deleteExpense,
  getExpenses,
  getFinancialSummary,
  getIncome,
  updateExpense,
  updateIncome,
} from "../services/financeApi";

import type {
  Expense,
  ExpenseCategory,
  ExpenseCreate,
  ExpenseFrequency,
  FinancialSummary,
} from "../types/finance";

const CATEGORIES: ExpenseCategory[] = [
  "rent",
  "food",
  "utilities",
  "transport",
  "communication",
  "healthcare",
  "entertainment",
  "shopping",
  "other",
];

const COLORS = [
  "#60a5fa",
  "#a78bfa",
  "#34d399",
  "#fbbf24",
  "#fb7185",
  "#22d3ee",
  "#f97316",
  "#818cf8",
  "#a3e635",
];

const formatJPY = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(amount);

const formatCategory = (category: string) =>
  category.charAt(0).toUpperCase() + category.slice(1);

const emptyForm: ExpenseCreate = {
  name: "",
  category: "rent",
  amount: 0,
  frequency: "monthly",
  is_estimated: false,
};

export default function PersonalFinanceDashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [income, setIncome] = useState(0);
  const [incomeInput, setIncomeInput] = useState("0");

  const [form, setForm] = useState<ExpenseCreate>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [expenseData, incomeData, summaryData] = await Promise.all([
        getExpenses(),
        getIncome(),
        getFinancialSummary(),
      ]);

      setExpenses(expenseData);
      setIncome(incomeData.monthly_take_home_salary_jpy);
      setIncomeInput(String(incomeData.monthly_take_home_salary_jpy));
      setSummary(summaryData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your financial dashboard.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Initial data fetch is an intentional synchronization with the API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDashboard();
  }, []);

  async function handleIncomeSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const amount = Number(incomeInput);

      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Enter a valid monthly income.");
      }

      await updateIncome({
        monthly_take_home_salary_jpy: amount,
      });

      await loadDashboard();
      setSuccess("Monthly income updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update income.");
    } finally {
      setSaving(false);
    }
  }

  async function handleExpenseSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!form.name.trim()) {
        throw new Error("Enter an expense name.");
      }

      if (!Number.isFinite(form.amount) || form.amount <= 0) {
        throw new Error("Enter an amount greater than zero.");
      }

      if (editingId === null) {
        await createExpense(form);
        setSuccess("Expense added successfully.");
      } else {
        await updateExpense(editingId, form);
        setSuccess("Expense updated successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save expense.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(expense: Expense) {
    setEditingId(expense.id);
    setForm({
      name: expense.name,
      category: expense.category,
      amount: expense.amount,
      frequency: expense.frequency,
      is_estimated: expense.is_estimated,
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await deleteExpense(id);
      await loadDashboard();
      setSuccess("Expense deleted successfully.");

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete expense.");
    }
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  }

  const categoryData = useMemo(
    () =>
      summary?.expenses_by_category.map((item) => ({
        ...item,
        name: formatCategory(item.category),
      })) ?? [],
    [summary],
  );

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-16 text-center text-slate-400">
        Loading your financial dashboard...
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <header>
        <p className="text-sm font-medium text-blue-400">
          FINANCIAL PLANNING / PERSONAL FINANCE
        </p>
        <h2 className="mt-2 text-3xl font-bold md:text-4xl">
          Your financial overview.
        </h2>
        <p className="mt-3 text-slate-400">
          Track your income, recurring expenses and monthly savings in Japan.
        </p>
      </header>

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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Monthly income"
          value={formatJPY(summary?.monthly_income ?? income)}
          description="Your estimated take-home income"
        />
        <MetricCard
          label="Monthly expenses"
          value={formatJPY(summary?.total_monthly_expenses ?? 0)}
          description="All recurring expenses"
        />
        <MetricCard
          label="Disposable income"
          value={formatJPY(summary?.disposable_income ?? income)}
          description="Income remaining after expenses"
          highlight
        />
        <MetricCard
          label="Savings rate"
          value={`${(summary?.savings_rate ?? 0).toFixed(2)}%`}
          description="Percentage of income remaining"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="h-fit rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <h3 className="text-lg font-semibold">Monthly income</h3>
          <p className="mt-1 text-sm text-slate-400">
            Set your monthly take-home salary in JPY.
          </p>

          <form onSubmit={handleIncomeSave} className="mt-5 space-y-4">
            <label className="block text-sm text-slate-300">
              Monthly take-home salary
              <input
                type="number"
                min="0"
                max="100000000"
                step="1"
                required
                value={incomeInput}
                onChange={(event) => setIncomeInput(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Update income"}
            </button>
          </form>

          <p className="mt-4 text-xs leading-5 text-slate-500">
            This value is currently managed separately from the Salary
            Calculator. You can enter its calculated monthly take-home amount.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <h3 className="text-lg font-semibold">Expense category breakdown</h3>
          <p className="mt-1 text-sm text-slate-400">
            Distribution of your monthly recurring expenses.
          </p>

          {categoryData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Add expenses to see your breakdown.
            </div>
          ) : (
            <div className="grid items-center gap-4 md:grid-cols-2">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="monthly_amount"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {categoryData.map((item, index) => (
                        <Cell
                          key={item.category}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatJPY(Number(value))}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "10px",
                        color: "#fff",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3">
                {categoryData.map((item, index) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span className="text-slate-300">{item.name}</span>
                    </div>
                    <span className="font-medium tabular-nums">
                      {formatJPY(item.monthly_amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="h-fit rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <h3 className="text-lg font-semibold">
            {editingId === null ? "Add an expense" : "Edit expense"}
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Record your recurring living expenses.
          </p>

          <form onSubmit={handleExpenseSubmit} className="mt-5 space-y-4">
            <label className="block text-sm text-slate-300">
              Expense name
              <input
                type="text"
                maxLength={100}
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="e.g. Apartment rent"
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
              />
            </label>

            <label className="block text-sm text-slate-300">
              Category
              <select
                value={form.category}
                onChange={(event) =>
                  setForm({
                    ...form,
                    category: event.target.value as ExpenseCategory,
                  })
                }
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {formatCategory(category)}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm text-slate-300">
                Amount (JPY)
                <input
                  type="number"
                  min="1"
                  max="100000000"
                  step="0.01"
                  required
                  value={form.amount || ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      amount: Number(event.target.value),
                    })
                  }
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-white outline-none focus:border-blue-400"
                />
              </label>

              <label className="block text-sm text-slate-300">
                Frequency
                <select
                  value={form.frequency}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      frequency: event.target.value as ExpenseFrequency,
                    })
                  }
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-3 text-white outline-none focus:border-blue-400"
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </label>
            </div>

            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={form.is_estimated}
                onChange={(event) =>
                  setForm({ ...form, is_estimated: event.target.checked })
                }
                className="h-4 w-4 accent-blue-500"
              />
              This is an estimated expense
            </label>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId === null
                    ? "Add expense"
                    : "Save changes"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="rounded-lg border border-slate-700 px-4 py-3 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Your expenses</h3>
              <p className="mt-1 text-sm text-slate-400">
                Manage your saved recurring expenses.
              </p>
            </div>
            <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
              {expenses.length} expenses
            </span>
          </div>

          {expenses.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              No expenses added yet.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-white">{expense.name}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatCategory(expense.category)} ·{" "}
                        {formatJPY(expense.amount)} / {expense.frequency}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-300">
                          {expense.is_estimated ? "Estimated" : "Manual"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(expense)}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-blue-500 hover:text-blue-300"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(expense.id)}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-red-500 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        JapanPath Finance · Financial estimates are for planning purposes.
      </footer>
    </main>
  );
}

function MetricCard({
  label,
  value,
  description,
  highlight = false,
}: {
  label: string;
  value: string;
  description: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        highlight
          ? "border-blue-500/40 bg-blue-500/10"
          : "border-slate-800 bg-[#111c30]"
      }`}
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}
