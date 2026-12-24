import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import SummaryCards from '../components/SummaryCards';
import CategoryChart from '../components/CategoryChart';
import TransactionList from '../components/TransactionList';
import { usePreferences } from '../context/PreferencesContext';

function buildMonthlyOverview(transactions) {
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
    const row = map.get(key);
    if (tx.type === 'income') {
      row.income += Number(tx.amount || 0);
    } else {
      row.expense += Number(tx.amount || 0);
    }
  }

  return Array.from(map.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-6);
}

export default function DashboardPage({
  summary,
  transactions,
  loading,
  onDelete,
  onGoToTransactions,
}) {
  const { formatMoney } = usePreferences();

  const recentTransactions = useMemo(
    () => (transactions || []).slice(0, 5),
    [transactions]
  );

  const monthlyData = useMemo(
    () => buildMonthlyOverview(transactions),
    [transactions]
  );

  return (
    <div className="page-stack">
      <SummaryCards summary={summary} />

      <div className="dashboard-grid">
        <div className="left-column">
          <section className="panel" aria-label="Monthly overview">
            <h2>Monthly Income vs. Expenses</h2>
            {monthlyData.length === 0 ? (
              <p className="empty-msg">
                Add transactions to see your monthly overview.
              </p>
            ) : (
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={monthlyData}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatMoney(value)} />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <CategoryChart data={summary.expensesByCategory} />
        </div>

        <section className="panel" aria-label="Recent transactions">
          <div className="panel-header-row">
            <h2>Recent Transactions</h2>
            <button
              type="button"
              className="btn-link"
              onClick={onGoToTransactions}
            >
              View all
            </button>
          </div>

          <TransactionList
            transactions={recentTransactions}
            onDelete={onDelete}
            loading={loading}
          />
        </section>
      </div>
    </div>
  );
}