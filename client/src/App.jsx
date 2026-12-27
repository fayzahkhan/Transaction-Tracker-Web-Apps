import { useCallback, useEffect, useState } from 'react';
import LandingPage from './LandingPage';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

const API_URL = 'http://localhost:5000/api/transactions';

const INITIAL_SUMMARY = {
  totalIncome: 0,
  totalExpenses: 0,
  balance: 0,
  expensesByCategory: [],
};

function getApiErrorMessage(data, fallback) {
  return (
    data?.details?.[0]?.msg ||
    data?.errors?.[0]?.msg ||
    data?.error ||
    fallback
  );
}

function App() {
  const [started, setStarted] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [editing, setEditing] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setError('');

      const params = new URLSearchParams();
      if (typeFilter) params.append('type', typeFilter);
      if (categoryFilter) params.append('category', categoryFilter);
      const query = params.toString() ? `?${params.toString()}` : '';

      const [txRes, sumRes] = await Promise.all([
        fetch(`${API_URL}${query}`),
        fetch(`${API_URL}/summary`),
      ]);

      if (!txRes.ok || !sumRes.ok) {
        throw new Error('Failed to load data from server.');
      }

      const txData = await txRes.json();
      const sumData = await sumRes.json();

      setTransactions(Array.isArray(txData) ? txData : []);
      setSummary({
        totalIncome: Number(sumData.totalIncome || 0),
        totalExpenses: Number(sumData.totalExpenses || 0),
        balance: Number(sumData.balance || 0),
        expensesByCategory: Array.isArray(sumData.expensesByCategory)
          ? sumData.expensesByCategory
          : [],
      });
    } catch (err) {
      setError(err.message || 'Unable to reach backend API.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, categoryFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = async (newTx) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTx),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        getApiErrorMessage(data, 'Failed to save transaction.')
      );
    }

    await fetchData();
  };

  const handleUpdate = async (id, changes) => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(
        getApiErrorMessage(data, 'Failed to update transaction.')
      );
    }

    setEditing(null);
    await fetchData();
  };

  const handleDelete = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(getApiErrorMessage(data, 'Failed to delete transaction.'));
      return;
    }

    if (editing && editing._id === id) {
      setEditing(null);
    }
    await fetchData();
  };

  const handleResetFilters = () => {
    setTypeFilter('');
    setCategoryFilter('');
    setSearchQuery('');
  };

  const handleStartEdit = (tx) => {
    setEditing(tx);
    setActivePage('transactions');
  };

  if (!started) {
    return <LandingPage onStart={() => setStarted(true)} />;
  }

  return (
    <Layout
      activePage={activePage}
      onNavigate={setActivePage}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onBackToLanding={() => setStarted(false)}
    >
      {error && (
        <p className="error-msg" role="alert">
          {error}
        </p>
      )}

      {activePage === 'dashboard' && (
        <DashboardPage
          summary={summary}
          transactions={transactions}
          loading={loading}
          onDelete={handleDelete}
          onGoToTransactions={() => setActivePage('transactions')}
        />
      )}

      {activePage === 'transactions' && (
        <TransactionsPage
          transactions={transactions}
          loading={loading}
          editing={editing}
          searchQuery={searchQuery}
          typeFilter={typeFilter}
          categoryFilter={categoryFilter}
          onTypeChange={setTypeFilter}
          onCategoryChange={setCategoryFilter}
          onResetFilters={handleResetFilters}
          onAdd={handleAdd}
          onEdit={handleStartEdit}
          onUpdate={handleUpdate}
          onCancelEdit={() => setEditing(null)}
          onDelete={handleDelete}
        />
      )}

      {activePage === 'analytics' && (
        <AnalyticsPage summary={summary} transactions={transactions} />
      )}

      {activePage === 'settings' && <SettingsPage />}
    </Layout>
  );
}

export default App;