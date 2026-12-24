import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

import CostOfLiving from './components/Cost_Of_Living'
import { calculateSalary } from './services/salaryApi'
import { updateIncome } from './services/financeApi'
import type { SalaryCalculationResponse } from './types/salary'
import AuthScreen from './components/AuthScreen'
import ScenarioDashboard from './components/ScenarioDashboard'
import PersonalFinanceDashboard from './components/PersonalFinanceDashboard'
import RelocationDashboard from "./components/RelocationDashboard";
import {
  getAccessToken,
  getCurrentUser,
  logoutUser,
} from './services/authApi'
import type { User } from './types/auth'

const PREFECTURES = [
  'Hokkaido', 'Aomori', 'Iwate', 'Miyagi', 'Akita',
  'Yamagata', 'Fukushima', 'Ibaraki', 'Tochigi', 'Gunma',
  'Saitama', 'Chiba', 'Tokyo', 'Kanagawa', 'Niigata',
  'Toyama', 'Ishikawa', 'Fukui', 'Yamanashi', 'Nagano',
  'Gifu', 'Shizuoka', 'Aichi', 'Mie', 'Shiga', 'Kyoto',
  'Osaka', 'Hyogo', 'Nara', 'Wakayama', 'Tottori',
  'Shimane', 'Okayama', 'Hiroshima', 'Yamaguchi',
  'Tokushima', 'Kagawa', 'Ehime', 'Kochi', 'Fukuoka',
  'Saga', 'Nagasaki', 'Kumamoto', 'Oita', 'Miyazaki',
  'Kagoshima', 'Okinawa',
]

const DEDUCTION_LABELS: Record<string, string> = {
  health_insurance: 'Health Insurance',
  employees_pension: 'Pension Insurance',
  employment_insurance: 'Employment Insurance',
  national_income_tax: 'National Income Tax',
  resident_tax: 'Resident Tax',
}

const CHART_COLORS = [
  '#60a5fa',
  '#a78bfa',
  '#34d399',
  '#fbbf24',
  '#fb7185',
]

const formatJPY = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount)

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authChecking, setAuthChecking] = useState(true)

  useEffect(() => {
    async function checkSession() {
      if (!getAccessToken()) {
        setAuthChecking(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
      } catch {
        logoutUser()
      } finally {
        setAuthChecking(false)
      }
    }

    checkSession()
  }, [])

  function handleLogout() {
    logoutUser()
    setUser(null)
    setResult(null)
  }

  const [salary, setSalary] = useState('5000000')
  const [age, setAge] = useState('25')
  const [prefecture, setPrefecture] = useState('Tokyo')

  const [result, setResult] =
    useState<SalaryCalculationResponse | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [incomeSyncing, setIncomeSyncing] = useState(false)
  const [incomeSyncMessage, setIncomeSyncMessage] = useState('')
  const [activeTab, setActiveTab] =
  useState<'salary' | 'cities' | 'scenarios' | 'relocation' | 'finance'>('salary')

  async function handleCalculate(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await calculateSalary({
        annual_gross_salary: Number(salary),
        age: Number(age),
        prefecture,
      })

      setResult(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleUseSalaryForFinance() {
    if (!result) return

    setIncomeSyncing(true)
    setIncomeSyncMessage('')
    setError('')

    try {
      await updateIncome({
        monthly_take_home_salary_jpy: result.monthly_take_home_salary,
      })
      setIncomeSyncMessage('Monthly take-home salary saved to Personal Finance.')
      setActiveTab('finance')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save salary to Personal Finance.',
      )
    } finally {
      setIncomeSyncing(false)
    }
  }

  const deductionData = result
    ? Object.entries(result.deductions)
        .filter(([key]) => key !== 'total_social_insurance')
        .map(([key, value]) => ({
          name: DEDUCTION_LABELS[key] || key.replaceAll('_', ' '),
          amount: value,
        }))
    : []

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b1120] text-slate-300">
        Checking your session...
      </div>
    )
  }

  if (!user) {
    return <AuthScreen onLogin={setUser} />
  }

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0f172a]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="text-blue-400">JapanPath</span> Finance
            </h1>

            <p className="mt-1 text-xs text-slate-400">
              Japan Relocation & Financial Intelligence
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('salary')}
              className={`rounded-lg px-4 py-2 text-sm transition ${
                activeTab === 'salary'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Salary Calculator
            </button>

            <button
              onClick={() => setActiveTab('cities')}
              className={`rounded-lg px-4 py-2 text-sm transition ${
                activeTab === 'cities'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              City Comparison
            </button>

            <button
              onClick={() => setActiveTab('scenarios')}
              className={`rounded-lg px-4 py-2 text-sm transition ${
                activeTab === 'scenarios'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Scenario Comparison
            </button>

            <button
              onClick={() => setActiveTab("relocation")}
              className={`rounded-lg px-4 py-2 text-sm transition ${
                activeTab === "relocation"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              Relocation Planning
            </button>

            <button
              onClick={() => setActiveTab('finance')}
              className={`rounded-lg px-4 py-2 text-sm transition ${
                activeTab === 'finance'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Personal Finance
            </button>

            <div className="ml-2 flex items-center gap-3 border-l border-slate-700 pl-4">
              <span className="text-sm text-slate-300">
                {user.username}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-red-500 hover:text-red-400"
              >
                Logout
              </button>
            </div>
          </nav>
        </div>
      </header>

      {activeTab === 'salary' ? (
        <main className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-8">
            <p className="text-sm font-medium text-blue-400">
              FINANCIAL PLANNING / JAPAN
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Understand your Japanese salary.
            </h2>

            <p className="mt-3 max-w-2xl text-slate-400">
              Estimate your take-home pay after Japanese income taxes
              and employee social insurance contributions.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
            <section className="h-fit rounded-2xl border border-slate-800 bg-[#111c30] p-6">
              <h3 className="text-lg font-semibold">
                Salary details
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Enter your employment information.
              </p>

              <form
                onSubmit={handleCalculate}
                className="mt-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor="salary"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Annual gross salary (JPY)
                  </label>

                  <input
                    id="salary"
                    type="number"
                    min="1"
                    max="100000000"
                    required
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-400"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Your yearly salary before deductions.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="age"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Age
                  </label>

                  <input
                    id="age"
                    type="number"
                    min="18"
                    max="74"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prefecture"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Prefecture
                  </label>

                  <select
                    id="prefecture"
                    value={prefecture}
                    onChange={(e) => setPrefecture(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-400"
                  >
                    {PREFECTURES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? 'Calculating...'
                    : 'Calculate take-home salary'}
                </button>
              </form>
            </section>

            <section className="space-y-6">
              {!result && (
                <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#111c30] p-8 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl">
                    ¥
                  </div>

                  <h3 className="text-xl font-semibold">
                    Your financial overview
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                    Enter your salary details and calculate your
                    estimated Japanese take-home pay.
                  </p>
                </div>
              )}

              {result && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <MetricCard
                      label="Monthly take-home"
                      value={formatJPY(result.monthly_take_home_salary)}
                      description="Estimated after deductions"
                      highlight
                    />

                    <MetricCard
                      label="Annual take-home"
                      value={formatJPY(result.annual_take_home_salary)}
                      description="Your estimated yearly income"
                    />

                    <MetricCard
                      label="Monthly gross salary"
                      value={formatJPY(result.monthly_gross_salary)}
                      description="Before taxes and insurance"
                    />

                    <MetricCard
                      label="Annual deductions"
                      value={formatJPY(result.total_annual_deductions)}
                      description="Estimated yearly deductions"
                    />
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          Salary composition
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          How your gross salary is distributed.
                        </p>
                      </div>

                      <span className="text-sm font-medium text-slate-300">
                        {(
                          (result.annual_take_home_salary /
                            result.annual_gross_salary) *
                          100
                        ).toFixed(1)}
                        % retained
                      </span>
                    </div>

                    <div className="mt-6 flex h-5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-700"
                        style={{
                          width: `${
                            (result.annual_take_home_salary /
                              result.annual_gross_salary) *
                            100
                          }%`,
                        }}
                      />

                      <div
                        className="h-full bg-rose-400 transition-all duration-700"
                        style={{
                          width: `${
                            (result.total_annual_deductions /
                              result.annual_gross_salary) *
                            100
                          }%`,
                        }}
                      />
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                          <span className="text-sm text-slate-400">
                            Take-home salary
                          </span>
                        </div>

                        <p className="mt-2 text-lg font-semibold text-emerald-400">
                          {formatJPY(result.annual_take_home_salary)}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                          <span className="text-sm text-slate-400">
                            Total deductions
                          </span>
                        </div>

                        <p className="mt-2 text-lg font-semibold text-rose-400">
                          {formatJPY(result.total_annual_deductions)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
                      <h3 className="font-semibold">
                        Deduction breakdown
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        Estimated annual deductions by category.
                      </p>

                      <div className="mt-4 h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={deductionData}
                              dataKey="amount"
                              nameKey="name"
                              innerRadius={65}
                              outerRadius={95}
                              paddingAngle={3}
                            >
                              {deductionData.map((_, index) => (
                                <Cell
                                  key={index}
                                  fill={
                                    CHART_COLORS[
                                      index % CHART_COLORS.length
                                    ]
                                  }
                                />
                              ))}
                            </Pie>

                            <Tooltip
                              formatter={(value) =>
                                formatJPY(Number(value))
                              }
                              contentStyle={{
                                backgroundColor: '#0f172a',
                                border: '1px solid #334155',
                                borderRadius: '10px',
                                color: '#fff',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="mt-2 space-y-3">
                        {deductionData.map((item, index) => (
                          <div
                            key={item.name}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    CHART_COLORS[
                                      index % CHART_COLORS.length
                                    ],
                                }}
                              />

                              <span className="text-slate-300">
                                {item.name}
                              </span>
                            </div>

                            <span className="text-right">
                              <span className="block font-medium tabular-nums">
                                {formatJPY(item.amount)}
                              </span>

                              <span className="text-xs text-slate-500">
                                {(
                                  (item.amount /
                                    result.total_annual_deductions) *
                                  100
                                ).toFixed(1)}
                                %
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
                      <h3 className="font-semibold">
                        Salary summary
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        Where your annual salary goes.
                      </p>

                      <div className="mt-8 space-y-6">
                        <SummaryRow
                          label="Annual gross salary"
                          value={result.annual_gross_salary}
                        />

                        <SummaryRow
                          label="Total deductions"
                          value={result.total_annual_deductions}
                          negative
                        />

                        <div className="border-t border-slate-700 pt-5">
                          <p className="text-sm text-slate-400">
                            Annual take-home salary
                          </p>

                          <p className="mt-2 text-2xl font-bold text-emerald-400">
                            {formatJPY(result.annual_take_home_salary)}
                          </p>
                        </div>

                        <div className="rounded-xl bg-blue-500/10 p-4">
                          <p className="text-sm text-blue-300">
                            Estimated monthly income remaining before
                            living expenses
                          </p>

                          <p className="mt-2 text-2xl font-bold text-white">
                            {formatJPY(
                              result.estimated_monthly_savings_before_expenses,
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-semibold text-white">
                          Use this salary in Personal Finance
                        </h3>
                        <p className="mt-1 text-sm text-slate-300">
                          Save your calculated monthly take-home pay as your personal finance income.
                        </p>
                        {incomeSyncMessage && (
                          <p className="mt-2 text-sm text-emerald-300">
                            {incomeSyncMessage}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleUseSalaryForFinance}
                        disabled={incomeSyncing}
                        className="shrink-0 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {incomeSyncing ? 'Saving...' : 'Use this take-home salary'}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-[#111c30] p-6">
                    <h3 className="font-semibold">
                      Calculation assumptions
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      Important limitations of this estimate.
                    </p>

                    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-400">
                      {result.assumptions.map((assumption, index) => (
                        <li key={index}>{assumption}</li>
                      ))}
                    </ul>

                    <p className="mt-4 text-xs text-slate-500">
                      Tax year: {result.tax_year} · Currency: {result.currency}
                    </p>
                  </div>
                </>
              )}
            </section>
          </div>

          <footer className="mt-12 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
            JapanPath Finance · Financial estimates are for planning
            purposes and are not official payroll calculations.
          </footer>
        </main>
      ) : activeTab === 'cities' ? (
        <CostOfLiving
          monthlyTakeHomeSalary={
            result?.monthly_take_home_salary ?? null
          }
        />
      ) : activeTab === 'scenarios' ? (
        <ScenarioDashboard />
      ) : activeTab === 'relocation' ? (
        <RelocationDashboard />
      ) : (
        <PersonalFinanceDashboard />
      )}
    </div>
  )
}

interface MetricCardProps {
  label: string
  value: string
  description: string
  highlight?: boolean
}

function MetricCard({
  label,
  value,
  description,
  highlight = false,
}: MetricCardProps) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        highlight
          ? 'border-blue-500/40 bg-blue-500/10'
          : 'border-slate-800 bg-[#111c30]'
      }`}
    >
      <p className="text-sm text-slate-400">{label}</p>

      <p className="mt-3 text-2xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  negative = false,
}: {
  label: string
  value: number
  negative?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-slate-400">
        {label}
      </span>

      <span
        className={`font-semibold tabular-nums ${
          negative ? 'text-red-400' : 'text-white'
        }`}
      >
        {negative ? '- ' : ''}
        {formatJPY(value)}
      </span>
    </div>
  )
}

export default App