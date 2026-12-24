import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import CategoryChart from '../components/CategoryChart';
import { usePreferences } from '../context/PreferencesContext';

function buildMonthlySeries(transactions) {
  const map = new Map();

  for (const tx of transactions || []) {
    const d = new Date(tx.date);
    if (Number.isNaN(d.getTime())) continue;

    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    });

    if (!map.has(key)) {
      map.set(key, { key, month: label, income: 0, expense: 0 });
    }
    const entry = map.get(key);
    if (tx.type === 'income') {
      entry.income += Number(tx.amount || 0);
    } else {
      entry.expense += Number(tx.amount || 0);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
}

export default function AnalyticsPage({ summary, transactions }) {
  const { formatMoney } = usePreferences();

  const monthlySeries = useMemo(
    () => buildMonthlySeries(transactions),
    [transactions]
  );

  const comparisonData = useMemo(
    () => [
      {
        name: 'Totals',
        Income: Number(summary.totalIncome || 0),
        Expenses: Number(summary.totalExpenses || 0),
      },
    ],
    [summary.totalIncome, summary.totalExpenses]
  );

  const savingsRate =
    summary.totalIncome > 0
      ? Math.max(
          0,
          (((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) *
            100).toFixed(1)
        )
      : 0;

  return (
    <div className="page-stack">
      <section className="summary-grid" aria-label="Analytics overview">
        <div className="card income">
          <h2>Total Income</h2>
          <p>{formatMoney(summary.totalIncome)}</p>
        </div>
        <div className="card expense">
          <h2>Total Expenses</h2>
          <p>{formatMoney(summary.totalExpenses)}</p>
        </div>
        <div className="card balance">
          <h2>Net Balance ({savingsRate}% saved)</h2>
          <p>{formatMoney(summary.balance)}</p>
        </div>
      </section>

      <div className="analytics-grid">
        <section className="panel" aria-label="Income versus expenses">
          <h2>Income vs. Expenses</h2>
          {summary.totalIncome === 0 && summary.totalExpenses === 0 ? (
            <p className="empty-msg">No transaction totals to compare yet.</p>
          ) : (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatMoney(value)} />
                  <Legend />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="panel" aria-label="Monthly spending trend">
          <h2>Monthly Spending Trend</h2>
          {monthlySeries.length === 0 ? (
            <p className="empty-msg">Add expenses across months to view a trend.</p>
          ) : (
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={monthlySeries}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatMoney(value)} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke="#ef4444"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#10b981"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <CategoryChart data={summary.expensesByCategory} donut />
      </div>
    </div>
  );
}