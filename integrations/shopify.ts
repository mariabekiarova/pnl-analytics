/**
 * Shopify Integration Stub
 * Replace with real Shopify Admin API calls when ready.
 * Environment variables: SHOPIFY_STORE_DOMAIN, SHOPIFY_ACCESS_TOKEN
 */

export type ShopifyOrder = {
  id: string;
  totalPrice: number;
  currency: string;
  createdAt: string;
  financialStatus: "paid" | "refunded" | "partially_refunded" | "pending";
};

export type ShopifyRevenueSummary = {
  period: string;
  totalRevenue: number;
  orderCount: number;
  refunds: number;
  netRevenue: number;
};

/** Fetch orders for a given period (YYYY-MM) */
export async function fetchOrdersForPeriod(period: string): Promise<ShopifyOrder[]> {
  // TODO: replace with real Shopify Admin API
  // const [year, month] = period.split("-");
  // const url = `https://${process.env.SHOPIFY_STORE_DOMAIN}/admin/api/2024-01/orders.json?...`;
  console.warn("[Shopify stub] fetchOrdersForPeriod called for", period);
  return [];
}

/** Aggregate Shopify revenue into a monthly summary */
export async function getRevenueSummary(period: string): Promise<ShopifyRevenueSummary> {
  console.warn("[Shopify stub] getRevenueSummary called for", period);
  return { period, totalRevenue: 0, orderCount: 0, refunds: 0, netRevenue: 0 };
}

/** Sync Shopify revenue into the P&L app for a given period */
export async function syncRevenueToApp(period: string): Promise<{ synced: boolean; amount: number }> {
  console.warn("[Shopify stub] syncRevenueToApp called for", period);
  return { synced: false, amount: 0 };
}
