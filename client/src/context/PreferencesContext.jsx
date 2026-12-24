import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'tt_preferences_v1';

const CURRENCY_CONFIG = {
  AED: { locale: 'en-AE', currency: 'AED', rate: 3.6725 },
  USD: { locale: 'en-US', currency: 'USD', rate: 1 },
  GBP: { locale: 'en-GB', currency: 'GBP', rate: 0.79 },
};

const DEFAULT_PREFS = {
  currency: 'USD',
  theme: 'light',
  compactRows: false,
};

const PreferencesContext = createContext(null);

export function PreferencesProvider({ children }) {
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return { ...DEFAULT_PREFS, ...(saved || {}) };
    } catch {
      return DEFAULT_PREFS;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [prefs]);

  const setCurrency = (currency) => {
    if (!CURRENCY_CONFIG[currency]) return;
    setPrefs((prev) => ({ ...prev, currency }));
  };

  const setTheme = (theme) => {
    if (theme !== 'light' && theme !== 'dark') return;
    setPrefs((prev) => ({ ...prev, theme }));
  };

  const setCompactRows = (compactRows) => {
    setPrefs((prev) => ({ ...prev, compactRows: Boolean(compactRows) }));
  };

  // Stored amounts are treated as base USD; convert for display
  const formatMoney = (amountInUsd) => {
    const cfg = CURRENCY_CONFIG[prefs.currency] || CURRENCY_CONFIG.USD;
    const converted = Number(amountInUsd || 0) * cfg.rate;
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
      maximumFractionDigits: 2,
    }).format(converted);
  };

  const currencySymbol = () => {
    const cfg = CURRENCY_CONFIG[prefs.currency] || CURRENCY_CONFIG.USD;
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
    })
      .formatToParts(0)
      .find((p) => p.type === 'currency')?.value || cfg.currency;
  };

  return (
    <PreferencesContext.Provider
      value={{
        currency: prefs.currency,
        theme: prefs.theme,
        compactRows: prefs.compactRows,
        setCurrency,
        setTheme,
        setCompactRows,
        formatMoney,
        currencySymbol,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used inside PreferencesProvider');
  }
  return ctx;
}