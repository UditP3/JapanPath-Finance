import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

type DeductionChartItem = {
  name: string
  amount: number
}

interface SalaryDeductionChartProps {
  data: DeductionChartItem[]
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

export default function SalaryDeductionChart({
  data,
}: SalaryDeductionChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="amount"
          nameKey="name"
          innerRadius={65}
          outerRadius={95}
          paddingAngle={3}
        >
          {data.map((item, index) => (
            <Cell
              key={item.name}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => formatJPY(Number(value))}
          contentStyle={{
            backgroundColor: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '10px',
            color: '#fff',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
