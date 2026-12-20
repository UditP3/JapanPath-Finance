import { useEffect, useState } from 'react'
import { getCityCosts } from '../services/costOfLivingApi'
import type { CityCost, MonthlyExpenses } from '../types/costOfLiving'

const formatJPY = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount)

const EXPENSE_FIELDS: {
  key: keyof MonthlyExpenses
  label: string
}[] = [
  { key: 'rent', label: 'Rent' },
  { key: 'food', label: 'Food & groceries' },
  { key: 'utilities', label: 'Utilities' },
  {
    key: 'transport_communication',
    label: 'Transport & communication',
  },
  { key: 'miscellaneous', label: 'Miscellaneous' },
]

function CostOfLiving({
  monthlyTakeHomeSalary,
}: {
  monthlyTakeHomeSalary: number | null
}) {
  const [cities, setCities] = useState<CityCost[]>([])
  const [expenses, setExpenses] = useState<
    Record<string, MonthlyExpenses>
  >({})
  const [manualIncome, setManualIncome] = useState('350000')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadCities() {
      try {
        const data = await getCityCosts()
        setCities(data)

        const initialExpenses: Record<string, MonthlyExpenses> = {}

        data.forEach((city) => {
          initialExpenses[city.city] = { ...city.monthly_expenses }
        })

        setExpenses(initialExpenses)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load city information.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadCities()
  }, [])

  const monthlyIncome =
    monthlyTakeHomeSalary ?? Math.max(0, Number(manualIncome) || 0)

  function updateExpense(
    cityName: string,
    field: keyof MonthlyExpenses,
    value: string,
  ) {
    const amount = Math.max(0, Math.floor(Number(value) || 0))

    setExpenses((previous) => ({
      ...previous,
      [cityName]: {
        ...previous[cityName],
        [field]: amount,
      },
    }))
  }

  function calculateTotal(cityName: string) {
    const cityExpenses = expenses[cityName]

    if (!cityExpenses) return 0

    return Object.values(cityExpenses).reduce(
      (total, amount) => total + amount,
      0,
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center text-slate-400">
        Loading city information...
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center text-red-400">
        {error}
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <p className="text-sm font-medium text-blue-400">
          FINANCIAL PLANNING / JAPAN
        </p>

        <h2 className="mt-2 text-3xl font-bold md:text-4xl">
          Where should you live in Japan?
        </h2>

        <p className="mt-3 max-w-2xl text-slate-400">
          Compare estimated monthly living expenses across three
          major Japanese cities and understand how much money
          you could have left each month.
        </p>
      </div>

      <section className="mb-8 rounded-2xl border border-slate-800 bg-[#111c30] p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-semibold">Monthly income</h3>
            <p className="mt-1 text-sm text-slate-400">
              Used to calculate your remaining disposable income.
            </p>
          </div>

          {monthlyTakeHomeSalary !== null ? (
            <div>
              <p className="text-xs text-slate-400">
                From your salary calculator
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-400">
                {formatJPY(monthlyIncome)}
              </p>
            </div>
          ) : (
            <div>
              <label
                htmlFor="manual-income"
                className="mb-2 block text-sm text-slate-300"
              >
                Monthly take-home income (JPY)
              </label>
              <input
                id="manual-income"
                type="number"
                min="0"
                value={manualIncome}
                onChange={(event) => setManualIncome(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400 md:w-64"
              />
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {cities.map((city) => {
          const total = calculateTotal(city.city)
          const remaining = monthlyIncome - total

          const expensePercentage =
            monthlyIncome > 0 ? (total / monthlyIncome) * 100 : 0

          return (
            <section
              key={city.city}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c30]"
            >
              <div className="border-b border-slate-800 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">{city.city}</h3>
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                    Japan
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-400">
                  {city.area}
                </p>
              </div>

              <div className="space-y-4 p-5">
                <div className="space-y-3">
                  {EXPENSE_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`${city.city}-${field.key}`}
                        className="mb-1.5 block text-sm text-slate-400"
                      >
                        {field.label}
                      </label>

                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                          ¥
                        </span>

                        <input
                          id={`${city.city}-${field.key}`}
                          type="number"
                          min="0"
                          value={expenses[city.city]?.[field.key] ?? 0}
                          onChange={(event) =>
                            updateExpense(
                              city.city,
                              field.key,
                              event.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2.5 pl-8 pr-3 text-sm text-white outline-none focus:border-blue-400"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-700 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">
                      Total monthly expenses
                    </span>
                    <span className="font-semibold">
                      {formatJPY(total)}
                    </span>
                  </div>

                  <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        expensePercentage > 100
                          ? 'bg-red-400'
                          : 'bg-blue-400'
                      }`}
                      style={{
                        width: `${Math.min(expensePercentage, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>Income spent</span>
                    <span>{expensePercentage.toFixed(1)}%</span>
                  </div>
                </div>

                <div
                  className={`rounded-xl p-4 ${
                    remaining >= 0
                      ? 'bg-emerald-500/10'
                      : 'bg-red-500/10'
                  }`}
                >
                  <p className="text-sm text-slate-400">
                    Remaining monthly income
                  </p>

                  <p
                    className={`mt-2 text-2xl font-bold ${
                      remaining >= 0
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    }`}
                  >
                    {formatJPY(remaining)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {remaining >= 0
                      ? 'Available after estimated expenses'
                      : 'Expenses exceed your monthly income'}
                  </p>
                </div>
              </div>
            </section>
          )
        })}
      </div>

      <section className="mt-8 rounded-2xl border border-slate-800 bg-[#111c30] p-6">
        <h3 className="font-semibold">Data sources & assumptions</h3>

        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-400">
          <li>
            Rent uses 2023 one-person rented household survey
            figures.
          </li>
          <li>
            Food, utilities and transport/communication use
            2025 national one-person household expenditure
            reference figures.
          </li>
          <li>
            Miscellaneous expenses start at zero and should be
            adjusted to reflect your lifestyle.
          </li>
          <li>
            All figures are editable planning assumptions,
            not guaranteed current market prices.
          </li>
        </ul>
      </section>
    </main>
  )
}

export default CostOfLiving
