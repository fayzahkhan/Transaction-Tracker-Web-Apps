// Displays balance, income, and expenses using the user's active currency format.
import { usePreferences } from '../context/PreferencesContext';

export default function SummaryCards({ summary }) {
  const { formatMoney } = usePreferences();

  return (
    <section className="summary-grid">
      <div className="card balance">
        <h2>Total Balance</h2>
        <p>{formatMoney(summary.balance)}</p>
      </div>
      <div className="card income">
        <h2>Total Income</h2>
        <p>{formatMoney(summary.totalIncome)}</p>
      </div>
      <div className="card expense">
        <h2>Total Expenses</h2>
        <p>{formatMoney(summary.totalExpenses)}</p>
      </div>
    </section>
  );
}
