
function TransactionList({ transactions, onDelete, loading }) {
  const formatMoney = (value) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value || 0);

  if (loading) {
    return <p>Loading transactions...</p>;
  }

  if (transactions.length === 0) {
    return (
      <p className="empty-msg">
        No transactions found. Add one to get started!
      </p>
    );
  }

  return (
    <ul className="tx-list">
      {transactions.map((tx) => (
        <li key={tx._id} className={`tx-item ${tx.type}`}>
          <div className="tx-info">
            <strong>{tx.title}</strong>

            <span className="tx-meta">
              {tx.category} •{' '}
              {new Date(tx.date).toLocaleDateString()}
            </span>
          </div>

          <div className="tx-actions">
            <span className={`tx-amount ${tx.type}`}>
              {tx.type === 'income' ? '+' : '-'}
              {formatMoney(tx.amount)}
            </span>

            <button
              type="button"
              className="btn-delete"
              aria-label={`Delete ${tx.title}`}
              onClick={() => onDelete(tx._id)}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default TransactionList;
