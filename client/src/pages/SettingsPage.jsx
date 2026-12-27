import { usePreferences } from '../context/PreferencesContext';

export default function SettingsPage() {
  const {
    currency,
    theme,
    compactRows,
    monthlyBudget,
    setCurrency,
    setTheme,
    setCompactRows,
    setMonthlyBudget,
  } = usePreferences();

  return (
    <div className="page-stack">
      <section className="panel" aria-label="Appearance and currency settings">
        <h2>Display &amp; Currency Preferences</h2>

        <div className="settings-list">
          <div className="settings-row">
            <div>
              <strong>Theme</strong>
              <p className="settings-desc">Switch between light and dark mode.</p>
            </div>
            <div className="segmented">
              <button
                type="button"
                className={theme === 'light' ? 'active' : ''}
                onClick={() => setTheme('light')}
              >
                Light
              </button>
              <button
                type="button"
                className={theme === 'dark' ? 'active' : ''}
                onClick={() => setTheme('dark')}
              >
                Dark
              </button>
            </div>
          </div>

          <div className="settings-row">
            <label htmlFor="currency-select">
              <strong>Currency</strong>
              <span className="settings-desc">
                Applied across cards, charts, and lists.
              </span>
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="settings-select"
            >
              <option value="AED">AED (UAE Dirham)</option>
              <option value="USD">USD (US Dollar)</option>
              <option value="GBP">GBP (British Pound)</option>
            </select>
          </div>

          <div className="settings-row">
            <label htmlFor="budget-input">
              <strong>Monthly Budget Target (USD base)</strong>
              <span className="settings-desc">
                Shows a progress bar and alert on the Dashboard at 80% and 100%.
              </span>
            </label>
            <input
              id="budget-input"
              type="number"
              min="1"
              step="10"
              value={monthlyBudget}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val) && val > 0) setMonthlyBudget(val);
              }}
              className="settings-select"
            />
          </div>

          <div className="settings-row">
            <label htmlFor="compact-toggle">
              <strong>Compact transaction rows</strong>
              <span className="settings-desc">
                Reduce vertical spacing in transaction lists.
              </span>
            </label>
            <input
              id="compact-toggle"
              type="checkbox"
              checked={compactRows}
              onChange={(e) => setCompactRows(e.target.checked)}
            />
          </div>
        </div>
      </section>

      <section className="panel" aria-label="About Transaction Tracker">
        <h2>About Transaction Tracker</h2>
        <p className="settings-desc">
          University MERN stack group coursework project for tracking personal
          income and expenses. Preferences are saved locally in your browser via
          localStorage.
        </p>
      </section>
    </div>
  );
}