"use client";

import { useMemo, useSyncExternalStore } from "react";
import { emitLocalStorageChange, readLocalStorage, subscribeLocalStorage } from "../lib/local-storage-sync";

export type Currency = "USD" | "EUR" | "GBP" | "BGN";

const LS_KEY = "pnl-currency";

const FORMAT_LOCALES: Record<Currency, string> = {
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  BGN: "bg-BG",
};

function getCurrencyFormatter(currency: Currency) {
  return new Intl.NumberFormat(FORMAT_LOCALES[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
}

function getCompactCurrencyFormatter(currency: Currency) {
  return new Intl.NumberFormat(FORMAT_LOCALES[currency], {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  });
}

export function useCurrency() {
const currency = useSyncExternalStore<Currency>(
  (onChange) => subscribeLocalStorage(onChange, [LS_KEY]),
  () =>
    readLocalStorage<Currency>(LS_KEY, "USD", (raw) =>
      raw in FORMAT_LOCALES ? (raw as Currency) : "USD"
    ),
  (): Currency => "USD"
);

  const formatter = useMemo(() => getCurrencyFormatter(currency), [currency]);
  const compactFormatter = useMemo(() => getCompactCurrencyFormatter(currency), [currency]);

  const setCurrency = (c: Currency) => {
    localStorage.setItem(LS_KEY, c);
    emitLocalStorageChange(LS_KEY);
  };

  const formatCurrency = (amount: number): string => formatter.format(Math.round(amount));
  const formatCompactCurrency = (amount: number): string => compactFormatter.format(Math.round(amount));
  const currencySymbol =
    formatter
      .formatToParts(0)
      .find((part) => part.type === "currency")
      ?.value ?? currency;

  return {
    currency,
    setCurrency,
    formatCurrency,
    formatCompactCurrency,
    currencySymbol,
    currencies: Object.keys(FORMAT_LOCALES) as Currency[],
  };
}
