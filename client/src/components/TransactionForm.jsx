import { useEffect, useState } from 'react';

const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Entertainment',
  'Salary',
  'Freelance',
  'Other',
];

// ISO date string (YYYY-MM-DD) for <input type="date"> defaults.
const today = () => new Date().toISOString().split('T')[0];

export default function TransactionForm({ editing, onAdd, onUpdate, onCancel }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync fields when switching between add and edit modes, or clearing after save.
  useEffect(() => {
    setError('');
    if (!editing) {
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory('Food');
      setDate(today());
      return;
    }

    setTitle(editing.title || '');
    setAmount(editing.amount !== undefined ? String(editing.amount) : '');
    setType(editing.type === 'income' ? 'income' : 'expense');
    setCategory(editing.category || 'Food');
    setDate(editing.date ? new Date(editing.date).toISOString().split('T')[0] : today());
  }, [editing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = Number(amount);

    // Keep validation client-side to catch bad numbers before hitting the API.
    if (!title.trim()) return setError('Please enter a transaction title.');
    if (!Number.isFinite(num) || num <= 0) return setError('Amount must be greater than 0.');
    if (!category) return setError('Please select a category.');
    if (!date || Number.isNaN(new Date(date).getTime())) return setError('Please choose a valid date.');
    if (type !== 'income' && type !== 'expense') return setError('Type must be income or expense.');

    setError('');
    setSubmitting(true);

    const payload = { title: title.trim(), amount: num, type, category, date };

    try {
      if (editing && onUpdate) {
        await onUpdate(editing._id, payload);
      } else {
        await onAdd(payload);
        setTitle('');
        setAmount('');
      }
    } catch (err) {
      setError(err.message || 'Could not save transaction');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <h2>{editing ? 'Edit Transaction' : 'Add Transaction'}</h2>
      {error && <p className="error-msg" role="alert">{error}</p>}

      <form onSubmit={handleSubmit} className="tx-form" noValidate>
        <div className="form-group">
          <label htmlFor="tx-title">Title</label>
          <input
            id="tx-title"
            type="text"
            placeholder="e.g. Groceries, Part-time pay"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            {/* Amounts are stored in USD and converted at display time. */}
            <label htmlFor="tx-amount">Amount (USD base)</label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="tx-type">Type</label>
            <select id="tx-type" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="tx-category">Category</label>
            <select id="tx-category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tx-date">Date</label>
            <input id="tx-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Add Transaction'}
          </button>
          {editing && onCancel && (
            <button type="button" className="btn-reset" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
