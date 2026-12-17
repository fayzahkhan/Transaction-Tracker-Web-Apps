
function SummaryCards({ summary }) {
  const formatMoney = (value) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value || 0);

  return (
    <section className="summary-grid" aria-label="Financial summary">
      <div className="card balance">
        <h2>Balance</h2>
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

export default SummaryCards;
