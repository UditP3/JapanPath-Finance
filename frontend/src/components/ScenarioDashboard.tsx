import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

import {
  getScenarios,
  createScenario,
  updateScenario,
  deleteScenario,
  analyseScenario,
} from '../services/scenarioApi'

import type {
  Scenario,
  ScenarioInput,
  ScenarioAnalysis,
  MonthlyExpenses,
} from '../types/scenario'

const PREFECTURES = [
  'Tokyo',
  'Osaka',
  'Fukuoka',
  'Kanagawa',
  'Kyoto',
  'Aichi',
  'Hokkaido',
  'Saitama',
  'Chiba',
  'Hyogo',
]

const CITIES = ['Tokyo', 'Osaka', 'Fukuoka']

const EMPTY_EXPENSES: MonthlyExpenses = {
  rent: 0,
  food: 0,
  utilities: 0,
  transport_communication: 0,
  miscellaneous: 0,
}

const INITIAL_FORM: ScenarioInput = {
  name: '',
  annual_gross_salary: 5_000_000,
  age: 25,
  prefecture: 'Tokyo',
  city: 'Tokyo',
  monthly_expenses: { ...EMPTY_EXPENSES },
}

const formatJPY = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount)

function ScenarioDashboard() {
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [analyses, setAnalyses] = useState<ScenarioAnalysis[]>([])
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<ScenarioAnalysis | null>(null)

  const [form, setForm] = useState<ScenarioInput>({
    ...INITIAL_FORM,
    monthly_expenses: { ...EMPTY_EXPENSES },
  })

  const [editingId, setEditingId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadScenarios() {
    setLoading(true)
    setError('')

    try {
      const data = await getScenarios()
      setScenarios(data)

      const analysisResults = await Promise.all(
        data.map((scenario) => analyseScenario(scenario.id)),
      )

      setAnalyses(analysisResults)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load scenarios.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Initial data fetch is an intentional synchronization with the API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadScenarios()
  }, [])

  function updateExpense(
    key: keyof MonthlyExpenses,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      monthly_expenses: {
        ...previous.monthly_expenses,
        [key]: Math.max(0, Number(value) || 0),
      },
    }))
  }

  function resetForm() {
    setForm({
      ...INITIAL_FORM,
      monthly_expenses: { ...EMPTY_EXPENSES },
    })
    setEditingId(null)
  }

  function startEditing(scenario: Scenario) {
    setForm({
      name: scenario.name,
      annual_gross_salary: scenario.annual_gross_salary,
      age: scenario.age,
      prefecture: scenario.prefecture,
      city: scenario.city,
      monthly_expenses: { ...scenario.monthly_expenses },
    })

    setEditingId(scenario.id)
    setMessage('')
    setError('')
    setSelectedAnalysis(null)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingId !== null) {
        await updateScenario(editingId, form)
        setMessage('Scenario updated successfully.')
      } else {
        await createScenario(form)
        setMessage('Scenario created successfully.')
      }

      resetForm()
      await loadScenarios()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save scenario.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this scenario?',
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await deleteScenario(id)

      if (selectedAnalysis?.scenario_id === id) {
        setSelectedAnalysis(null)
      }

      if (editingId === id) {
        resetForm()
      }

      setMessage('Scenario deleted successfully.')
      await loadScenarios()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete scenario.',
      )
    }
  }

  async function handleAnalyse(id: number) {
    setError('')
    setSelectedAnalysis(null)

    try {
      const data = await analyseScenario(id)
      setSelectedAnalysis(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyse scenario.',
      )
    }
  }

  const comparisonData = analyses.map((analysis) => ({
    name: analysis.scenario_name,
    takeHome: analysis.monthly_take_home_salary,
    expenses: analysis.total_monthly_expenses,
    savings: analysis.annual_projected_savings,
  }))

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-6 py-10">
      <div>
        <p className="text-sm font-medium text-blue-400">
          FINANCIAL PLANNING / SCENARIO ANALYSIS
        </p>

        <h2 className="mt-2 text-3xl font-bold md:text-4xl">
          Compare your financial future.
        </h2>

        <p className="mt-3 max-w-2xl text-slate-400">
          Create different relocation and salary scenarios to understand
          how your income, expenses and savings could change.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
        <div className="mb-6">
          <h3 className="text-xl font-semibold">
            {editingId !== null ? 'Edit scenario' : 'Create a scenario'}
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Enter the salary and estimated monthly expenses for this scenario.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <FormField label="Scenario name">
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Tokyo - 5M Salary"
                className={inputClass}
              />
            </FormField>

            <FormField label="Annual gross salary (JPY)">
              <input
                type="number"
                required
                min="1"
                max="100000000"
                value={form.annual_gross_salary}
                onChange={(e) =>
                  setForm({
                    ...form,
                    annual_gross_salary: Number(e.target.value),
                  })
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Age">
              <input
                type="number"
                required
                min="18"
                max="74"
                value={form.age}
                onChange={(e) =>
                  setForm({ ...form, age: Number(e.target.value) })
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Prefecture">
              <select
                value={form.prefecture}
                onChange={(e) =>
                  setForm({ ...form, prefecture: e.target.value })
                }
                className={inputClass}
              >
                {PREFECTURES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </FormField>

            <FormField label="City">
              <select
                value={form.city}
                onChange={(e) =>
                  setForm({ ...form, city: e.target.value })
                }
                className={inputClass}
              >
                {CITIES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </FormField>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">
              Estimated monthly expenses (JPY)
            </h4>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  ['rent', 'Rent'],
                  ['food', 'Food and groceries'],
                  ['utilities', 'Utilities'],
                  ['transport_communication', 'Transport and communication'],
                  ['miscellaneous', 'Miscellaneous'],
                ] as const
              ).map(([key, label]) => (
                <FormField key={key} label={label}>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.monthly_expenses[key]}
                    onChange={(e) => updateExpense(key, e.target.value)}
                    className={inputClass}
                  />
                </FormField>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : editingId !== null
                  ? 'Update scenario'
                  : 'Save scenario'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-700 px-6 py-3 text-slate-300 hover:bg-slate-800"
              >
                Cancel editing
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">Saved scenarios</h3>
            <p className="mt-1 text-sm text-slate-400">
              Your saved financial plans.
            </p>
          </div>

          <span className="rounded-full bg-slate-800 px-3 py-1 text-sm text-slate-300">
            {scenarios.length} scenarios
          </span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-400">
            Loading scenarios...
          </p>
        ) : scenarios.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111c30] p-10 text-center">
            <h4 className="text-lg font-semibold">
              No scenarios saved yet
            </h4>
            <p className="mt-2 text-sm text-slate-400">
              Create your first scenario using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {scenarios.map((scenario) => (
              <div
                key={scenario.id}
                className="rounded-2xl border border-slate-800 bg-[#111c30] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold">{scenario.name}</h4>
                    <p className="mt-1 text-sm text-slate-400">
                      {scenario.city}, {scenario.prefecture}
                    </p>
                  </div>

                  <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs text-blue-300">
                    #{scenario.id}
                  </span>
                </div>

                <div className="mt-5 border-t border-slate-800 pt-4">
                  <p className="text-xs text-slate-500">
                    Annual gross salary
                  </p>
                  <p className="mt-1 text-xl font-semibold">
                    {formatJPY(scenario.annual_gross_salary)}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    onClick={() => handleAnalyse(scenario.id)}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-500"
                  >
                    Analyse
                  </button>

                  <button
                    onClick={() => startEditing(scenario)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(scenario.id)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedAnalysis && (
        <section className="space-y-5 rounded-2xl border border-slate-800 bg-[#111c30] p-6">
          <div>
            <p className="text-sm font-medium text-blue-400">
              FINANCIAL ANALYSIS
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              {selectedAnalysis.scenario_name}
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              {selectedAnalysis.city}, {selectedAnalysis.prefecture}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AnalysisCard
              label="Monthly take-home"
              value={formatJPY(selectedAnalysis.monthly_take_home_salary)}
            />

            <AnalysisCard
              label="Monthly expenses"
              value={formatJPY(selectedAnalysis.total_monthly_expenses)}
            />

            <AnalysisCard
              label="Disposable income"
              value={formatJPY(selectedAnalysis.monthly_disposable_income)}
              highlight
            />

            <AnalysisCard
              label="Projected annual savings"
              value={formatJPY(selectedAnalysis.annual_projected_savings)}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-slate-900/60 p-5">
              <h4 className="font-semibold">Monthly income breakdown</h4>

              <div className="mt-5 space-y-4">
                <AnalysisRow
                  label="Take-home salary"
                  value={selectedAnalysis.monthly_take_home_salary}
                />
                <AnalysisRow
                  label="Monthly expenses"
                  value={selectedAnalysis.total_monthly_expenses}
                />
                <AnalysisRow
                  label="Disposable income"
                  value={selectedAnalysis.monthly_disposable_income}
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/60 p-5">
              <h4 className="font-semibold">Income spent</h4>

              <p className="mt-5 text-3xl font-bold">
                {selectedAnalysis.income_spent_percentage.toFixed(2)}%
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Percentage of monthly take-home income used for expenses.
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-semibold">Calculation assumptions</h4>

            <ul className="list-disc space-y-2 pl-5 text-sm text-slate-400">
              {selectedAnalysis.assumptions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {comparisonData.length > 0 && (
        <section className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold">
              Financial scenario comparison
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Compare your estimated monthly cash flow and annual savings
              across different relocation scenarios.
            </p>
          </div>

          {/* Monthly cash flow chart */}
          <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
            <h4 className="font-semibold">
              Monthly income vs expenses
            </h4>

            <p className="mt-1 text-sm text-slate-400">
              Estimated take-home salary compared with monthly living expenses.
            </p>

            <div className="mt-6 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />

                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    tickFormatter={(value) =>
                      `${value / 1000}K`
                    }
                  />

                  <Tooltip
                    formatter={(value) => formatJPY(Number(value))}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '10px',
                      color: '#fff',
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="takeHome"
                    name="Monthly take-home"
                    fill="#60a5fa"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="expenses"
                    name="Monthly expenses"
                    fill="#fbbf24"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Annual savings chart */}
          <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
            <h4 className="font-semibold">
              Projected annual savings
            </h4>

            <p className="mt-1 text-sm text-slate-400">
              Estimated amount remaining after 12 months of projected expenses.
            </p>

            <div className="mt-6 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />

                  <YAxis
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    tickFormatter={(value) =>
                      `${value / 1_000_000}M`
                    }
                  />

                  <Tooltip
                    formatter={(value) => formatJPY(Number(value))}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '10px',
                      color: '#fff',
                    }}
                  />

                  <Bar
                    dataKey="savings"
                    name="Annual projected savings"
                    radius={[4, 4, 0, 0]}
                  >
                    {comparisonData.map((entry, index) => (
                      <Cell
                        key={`savings-${index}`}
                        fill={entry.savings >= 0 ? '#34d399' : '#f87171'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Negative savings represent a projected annual budget shortfall.
            </p>
          </div>
        </section>
      )}
    </main>
  )
}

const inputClass =
  'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400'

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>
      {children}
    </div>
  )
}

function AnalysisCard({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        highlight
          ? 'border-emerald-500/30 bg-emerald-500/10'
          : 'border-slate-800 bg-slate-900/60'
      }`}
    >
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-xl font-bold">{value}</p>
    </div>
  )
}

function AnalysisRow({
  label,
  value,
}: {
  label: string
  value: number
}) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold tabular-nums">{formatJPY(value)}</span>
    </div>
  )
}

export default ScenarioDashboard