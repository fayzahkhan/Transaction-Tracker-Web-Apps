import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { usePreferences } from '../context/PreferencesContext';

const COLORS = [
  '#5145e5',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#64748b',
];

function CategoryChart({ data, donut = false }) {
  const { formatMoney } = usePreferences();

  if (!data || data.length === 0) {
    return (
      <section className="panel" aria-label="Expenses by category chart">
        <h2>Spending by Category</h2>
        <p className="empty-msg">
          Add an expense to see your category breakdown.
        </p>
      </section>
    );
  }

  return (
    <section className="panel" aria-label="Expenses by category chart">
      <h2>Spending by Category</h2>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={donut ? 52 : 0}
              outerRadius={85}
              label={({ name, percent }) =>
                `${name} (${((percent || 0) * 100).toFixed(0)}%)`
              }
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.category}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip formatter={(value) => formatMoney(value)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default CategoryChart;