import React, { createContext, useContext, useState, useCallback } from "react";
import { useConfig } from "./ConfigProvider";

const CurrencyContext = createContext(null);

const CURRENCY_LOCALE = { EUR: "it-IT", USD: "en-US", GBP: "en-GB", CHF: "de-CH" };

export function CurrencyProvider({ children }) {
  const { config } = useConfig();
  const [currency, setCurrencyState] = useState(() => {
    try { return localStorage.getItem("sdb_currency") || "EUR"; } catch (e) { return "EUR"; }
  });

  const setCurrency = useCallback((code) => {
    setCurrencyState(code);
    try { localStorage.setItem("sdb_currency", code); } catch (e) {}
  }, []);

  const rates = config?.fx_rates || { EUR: 1, USD: 1.08, GBP: 0.85, CHF: 0.96 };

  const convert = useCallback((amountEur) => {
    const rate = rates[currency] || 1;
    return Math.round(amountEur * rate * 100) / 100;
  }, [rates, currency]);

  const formatPrice = useCallback((amountEur) => {
    const value = convert(amountEur);
    try {
      return new Intl.NumberFormat(CURRENCY_LOCALE[currency] || "en-US", {
        style: "currency", currency,
      }).format(value);
    } catch (e) {
      return `${currency} ${value.toFixed(2)}`;
    }
  }, [convert, currency]);

  const formatInCurrency = useCallback((value, cur) => {
    try {
      return new Intl.NumberFormat(CURRENCY_LOCALE[cur] || "en-US", {
        style: "currency", currency: cur,
      }).format(value);
    } catch (e) {
      return `${cur} ${Number(value).toFixed(2)}`;
    }
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convert, formatPrice, formatInCurrency, rates }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}
