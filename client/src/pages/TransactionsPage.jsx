import { useMemo, useState } from 'react';
import TransactionForm from '../components/TransactionForm';
import FilterBar from '../components/FilterBar';
import TransactionList from '../components/TransactionList';

export default function TransactionsPage({
  transactions,
  loading,
  editing,
  searchQuery,
  typeFilter,
  categoryFilter,
  onTypeChange,
  onCategoryChange,
  onResetFilters,
  onAdd,
  onEdit,
  onUpdate,
  onCancelEdit,
  onDelete,
}) {
  const [sortBy, setSortBy] = useState('date-desc');

  const visibleTransactions = useMemo(() => {
    const q = (searchQuery || '').trim().toLowerCase();
    const filtered = (transactions || []).filter((tx) => {
      if (!q) return true;
      return String(tx.title || '').toLowerCase().includes(q);
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'date-asc') {
        return new Date(a.date) - new Date(b.date);
      }
      if (sortBy === 'amount-desc') {
        return Number(b.amount) - Number(a.amount);
      }
      if (sortBy === 'amount-asc') {
        return Number(a.amount) - Number(b.amount);
      }
      return new Date(b.date) - new Date(a.date);
    });

    return sorted;
  }, [transactions, searchQuery, sortBy]);

  const handleExportCsv = () => {
    if (visibleTransactions.length === 0) return;

    const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const headers = ['Title', 'Type', 'Category', 'Amount (USD)', 'Date'];
    const rows = visibleTransactions.map((tx) => [
      escapeCsv(tx.title),
      escapeCsv(tx.type),
      escapeCsv(tx.category),
      escapeCsv(Number(tx.amount).toFixed(2)),
      escapeCsv(new Date(tx.date).toISOString().split('T')[0]),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'transactions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dashboard-grid">
      <div className="left-column">
        <TransactionForm
          editing={editing}
          onAdd={onAdd}
          onUpdate={onUpdate}
          onCancel={onCancelEdit}
        />
      </div>

      <section className="panel" aria-label="All transactions">
        <div className="panel-header-row">
          <h2>All Transactions ({visibleTransactions.length})</h2>
          <button
            type="button"
            className="btn-reset"
            onClick={handleExportCsv}
            disabled={visibleTransactions.length === 0}
          >
            Export CSV
          </button>
        </div>

        <FilterBar
          typeFilter={typeFilter}
          categoryFilter={categoryFilter}
          sortBy={sortBy}
          onTypeChange={onTypeChange}
          onCategoryChange={onCategoryChange}
          onSortChange={setSortBy}
          onReset={onResetFilters}
        />

        <TransactionList
          transactions={visibleTransactions}
          onEdit={onEdit}
          onDelete={onDelete}
          loading={loading}
        />
      </section>
    </div>
  );
}