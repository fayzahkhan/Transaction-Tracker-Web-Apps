import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { usePreferences } from '../context/PreferencesContext';

const COLORS = [
  '#5145e5',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#8b5cf6',
  '#84cc16',
];

function normalizeCategory(raw) {
  const cleaned = String(raw || 'Other').trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Other';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

function aggregateFromTransactions(transactions) {
  const totals = new Map();
  for (const tx of transactions || []) {
    if (String(tx?.type || '').toLowerCase() !== 'expense') continue;
    const label = normalizeCategory(tx.category);
    const amount = Number(tx.amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    totals.set(label, (totals.get(label) || 0) + amount);
  }
  return Array.from(totals.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export default function CategoryChart({ data = [], transactions = [] }) {
  const { formatMoney } = usePreferences();

  const chartData = useMemo(() => {
    const fromSummary = (Array.isArray(data) ? data : [])
      .map((item) => ({
        name: normalizeCategory(item.category ?? item.name ?? item._id),
        value: Number(item.total ?? item.value ?? 0),
      }))
      .filter((item) => Number.isFinite(item.value) && item.value > 0);

    const fromTx = aggregateFromTransactions(transactions);

    // Prefer transactions breakdown if summary only has 1 slice while transactions have more
    if (fromTx.length > fromSummary.length) {
      return fromTx;
    }

    // Merge any duplicate normalized labels from summary
    const merged = new Map();
    for (const row of fromSummary) {
      merged.set(row.name, (merged.get(row.name) || 0) + row.value);
    }
    return Array.from(merged.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data, transactions]);

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="panel" aria-label="Spending by category">
      <h2>Spending by Category</h2>

      {chartData.length === 0 ? (
        <p className="empty-msg">Add expense transactions to see categories.</p>
      ) : (
        <>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  minAngle={6}
                  label={({ name, value }) => {
                    const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                    return `${name} (${pct}%)`;
                  }}
                >
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[idx % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="tx-list compact" style={{ marginTop: 12 }}>
            {chartData.map((row, idx) => {
              const pct = total > 0 ? Math.round((row.value / total) * 100) : 0;
              return (
                <li key={row.name} className="tx-item">
                  <span className="tx-info">
                    <strong>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: COLORS[idx % COLORS.length],
                          marginRight: 8,
                        }}
                      />
                      {row.name}
                    </strong>
                  </span>
                  <span className="tx-meta">
                    {formatMoney(row.value)} ({pct}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}