import { useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';

export default function TransactionList({ transactions, onEdit, onDelete, loading, compact = false }) {
  const { formatMoney, compactRows } = usePreferences();
  // Track which row is pending delete so we don't need a modal.
  const [confirmId, setConfirmId] = useState(null);

  if (loading) return <p className="empty-msg">Loading transactions...</p>;
  if (!transactions || transactions.length === 0) {
    return <p className="empty-msg">No transactions found. Add one to get started!</p>;
  }

  // Allow compact density both from parent props and user preferences.
  const listClass = compact || compactRows ? 'tx-list compact' : 'tx-list';

  return (
    <ul className={listClass}>
      {transactions.map((tx) => (
        <li key={tx._id} className={`tx-item ${tx.type}`}>
          <div className="tx-info">
            <strong>{tx.title}</strong>
            <span className="tx-meta">
              {tx.category} • {new Date(tx.date).toLocaleDateString()}
            </span>
          </div>

          <div className="tx-actions">
            <span className={`tx-amount ${tx.type}`}>
              {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount)}
            </span>

            {onEdit && (
              <button type="button" className="btn-edit" onClick={() => onEdit(tx)}>
                Edit
              </button>
            )}

            {confirmId === tx._id ? (
              <div className="confirm-group">
                <button
                  type="button"
                  className="btn-delete"
                  onClick={async () => {
                    await onDelete(tx._id);
                    setConfirmId(null);
                  }}
                >
                  Confirm
                </button>
                <button type="button" className="btn-reset" onClick={() => setConfirmId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <button type="button" className="btn-delete" onClick={() => setConfirmId(tx._id)}>
                Delete
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
