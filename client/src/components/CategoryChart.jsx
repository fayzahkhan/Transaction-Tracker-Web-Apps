import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { usePreferences } from '../context/PreferencesContext';

const COLORS = ['#5145e5', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#8b5cf6', '#84cc16'];

// Normalize casing/spacing so "food" and "Food " merge into one slice.
function fixLabel(val) {
  const s = (val || 'Other').trim().replace(/\s+/g, ' ');
  return s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : 'Other';
}

export default function CategoryChart({ data = [], transactions = [] }) {
  const { formatMoney } = usePreferences();

  const chartData = useMemo(() => {
    const summaryTotals = {};
    for (const row of data) {
      const name = fixLabel(row.category || row.name || row._id);
      const amt = Number(row.total ?? row.value ?? 0);
      if (amt > 0) summaryTotals[name] = (summaryTotals[name] || 0) + amt;
    }

    const txTotals = {};
    let count = 0;
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const amt = Number(tx.amount);
      if (!amt || amt <= 0) continue;
      const name = fixLabel(tx.category);
      txTotals[name] = (txTotals[name] || 0) + amt;
      count += 1;
    }

    const fromSummary = Object.entries(summaryTotals).map(([name, value]) => ({ name, value }));
    const fromTx = Object.entries(txTotals).map(([name, value]) => ({ name, value }));

    // Prefer raw expense transactions if they cover more categories than the summary payload.
    const rows = count > 0 && fromTx.length > fromSummary.length ? fromTx : fromSummary;
    return rows.sort((a, b) => b.value - a.value);
  }, [data, transactions]);

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="panel">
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
                  // Small minAngle keeps tiny categories clickable and readable.
                  minAngle={6}
                  label={({ name, value }) => `${name} (${total ? Math.round((value / total) * 100) : 0}%)`}
                >
                  {chartData.map((entry, i) => (
                    <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatMoney(val)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="tx-list compact" style={{ marginTop: 12 }}>
            {chartData.map((row, i) => {
              const pct = total ? Math.round((row.value / total) * 100) : 0;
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
                          background: COLORS[i % COLORS.length],
                          marginRight: 8,
                        }}
                      />
                      {row.name}
                    </strong>
                  </span>
                  <span className="tx-meta">{formatMoney(row.value)} ({pct}%)</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
