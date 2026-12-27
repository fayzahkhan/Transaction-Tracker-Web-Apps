import { createContext, useContext, useEffect, useState } from 'react';

const PreferencesContext = createContext();

const RATES = { USD: 1, AED: 3.67, GBP: 0.79 };
const SYMBOLS = { USD: '$', AED: 'AED ', GBP: '£' };

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('tt-theme') || 'light'
  );
  const [currency, setCurrency] = useState(
    () => localStorage.getItem('tt-currency') || 'USD'
  );
  const [compactRows, setCompactRows] = useState(
    () => localStorage.getItem('tt-compact') === 'true'
  );
  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const saved = Number(localStorage.getItem('tt-budget'));
    return Number.isFinite(saved) && saved > 0 ? saved : 1000;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tt-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('tt-currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('tt-compact', String(compactRows));
  }, [compactRows]);

  useEffect(() => {
    localStorage.setItem('tt-budget', String(monthlyBudget));
  }, [monthlyBudget]);

  const formatMoney = (value) => {
    const rate = RATES[currency] || 1;
    const symbol = SYMBOLS[currency] || '$';
    const converted = Number(value || 0) * rate;
    return `${symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme,
        currency,
        setCurrency,
        compactRows,
        setCompactRows,
        monthlyBudget,
        setMonthlyBudget,
        formatMoney,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}