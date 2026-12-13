/**
 * Bank API Integration Stub (Open Banking / Plaid / TrueLayer)
 * Replace with real provider SDK when ready.
 * Environment variables: BANK_API_CLIENT_ID, BANK_API_SECRET
 */

export type BankTransaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  type: "debit" | "credit";
  category?: string;
};

export type BankAccount = {
  id: string;
  name: string;
  currency: string;
  balance: number;
  lastSynced: string;
};

/** List connected bank accounts */
export async function listAccounts(): Promise<BankAccount[]> {
  console.warn("[Bank API stub] listAccounts — not yet connected.");
  return [];
}

/** Fetch transactions for a period (YYYY-MM) from a connected account */
export async function fetchTransactions(
  accountId: string,
  period: string
): Promise<BankTransaction[]> {
  console.warn("[Bank API stub] fetchTransactions called for", accountId, period);
  return [];
}

/**
 * Auto-categorise transactions and import as costs
 * Maps debits → cost entries, credits → revenue entries
 */
export async function importTransactionsAsCosts(
  accountId: string,
  period: string
): Promise<{ imported: number; skipped: number }> {
  console.warn("[Bank API stub] importTransactionsAsCosts called for", accountId, period);
  return { imported: 0, skipped: 0 };
}

/** Generate an OAuth link to connect a bank account */
export function getConnectionUrl(redirectUri: string): string {
  console.warn("[Bank API stub] getConnectionUrl — not yet implemented.");
  return `https://bank-api-stub.example.com/connect?redirect=${encodeURIComponent(redirectUri)}`;
}
