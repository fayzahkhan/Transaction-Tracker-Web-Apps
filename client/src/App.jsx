import { useEffect, useState } from 'react';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import FilterBar from './components/FilterBar';
import TransactionList from './components/TransactionList';
import CategoryChart from './components/CategoryChart';
import './App.css';
import LandingPage from './LandingPage';

const API_URL = 'http://localhost:5000/api/transactions';

function App() {
  const [started, setStarted] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    expensesByCategory: [],
  });

  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setError('');

      const params = new URLSearchParams();

      if (typeFilter) params.append('type', typeFilter);
      if (categoryFilter) params.append('category', categoryFilter);

      const query = params.toString()
        ? `?${params.toString()}`
        : '';

      const [txRes, sumRes] = await Promise.all([
        fetch(`${API_URL}${query}`),
        fetch(`${API_URL}/summary`),
      ]);

      if (!txRes.ok || !sumRes.ok) {
        throw new Error('Failed to load data from server');
      }

      const txData = await txRes.json();
      const sumData = await sumRes.json();

      setTransactions(txData);
      setSummary(sumData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [typeFilter, categoryFilter]);

  const handleAdd = async (newTx) => {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newTx),
    });

    const data = await res.json();

    if (!res.ok) {
      const msg =
        data.errors?.[0]?.msg ||
        data.error ||
        'Failed to save transaction';

      throw new Error(msg);
    }

    await fetchData();
  };

  const handleDelete = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      setError('Failed to delete transaction');
      return;
    }

    await fetchData();
  };

  const handleResetFilters = () => {
    setTypeFilter('');
    setCategoryFilter('');
  };

  if (!started) {
    return <LandingPage onStart={() => setStarted(true)} />;
  }

  return (
    <div className="app-container">

      <header className="app-header">
        <h1>Transaction Tracker</h1>
        <p>Personal income &amp; expense dashboard</p>
      </header>

      <main>

        {error && (
          <p className="error-msg" role="alert">
            {error}
          </p>
        )}

        <SummaryCards summary={summary} />

        <div className="dashboard-grid">

          <div className="left-column">
            <TransactionForm onAdd={handleAdd} />

            <CategoryChart
              data={summary.expensesByCategory}
            />
          </div>

          <section
            className="panel"
            aria-label="Transaction history"
          >
            <h2>Transactions</h2>

            <FilterBar
              typeFilter={typeFilter}
              categoryFilter={categoryFilter}
              onTypeChange={setTypeFilter}
              onCategoryChange={setCategoryFilter}
              onReset={handleResetFilters}
            />

            <TransactionList
              transactions={transactions}
              onDelete={handleDelete}
              loading={loading}
            />
          </section>

        </div>
      </main>
    </div>
  );
}

export default App;