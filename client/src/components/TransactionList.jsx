import { useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';

function TransactionList({
  transactions,
  onEdit,
  onDelete,
  loading,
  compact = false,
}) {
  const { formatMoney, compactRows } = usePreferences();
  const [confirmId, setConfirmId] = useState(null);

  const isCompact = compact || compactRows;

  if (loading) {
    return <p className="empty-msg">Loading transactions...</p>;
  }

  if (!transactions || transactions.length === 0) {
    return (
      <p className="empty-msg">
        No transactions found. Add one to get started!
      </p>
    );
  }

  const handleConfirmDelete = async (id) => {
    await onDelete(id);
    setConfirmId(null);
  };

  return (
    <ul className={`tx-list ${isCompact ? 'compact' : ''}`}>
      {transactions.map((tx) => {
        const isConfirming = confirmId === tx._id;

        return (
          <li key={tx._id} className={`tx-item ${tx.type}`}>
            <div className="tx-info">
              <strong>{tx.title}</strong>
              <span className="tx-meta">
                {tx.category} • {new Date(tx.date).toLocaleDateString()}
              </span>
            </div>

            <div className="tx-actions">
              <span className={`tx-amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '-'}
                {formatMoney(tx.amount)}
              </span>

              {onEdit && (
                <button
                  type="button"
                  className="btn-edit"
                  aria-label={`Edit ${tx.title}`}
                  onClick={() => onEdit(tx)}
                >
                  Edit
                </button>
              )}

              {isConfirming ? (
                <div className="confirm-group">
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleConfirmDelete(tx._id)}
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    className="btn-reset"
                    onClick={() => setConfirmId(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-delete"
                  aria-label={`Delete ${tx.title}`}
                  onClick={() => setConfirmId(tx._id)}
                >
                  Delete
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default TransactionList;