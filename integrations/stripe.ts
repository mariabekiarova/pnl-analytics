/**
 * Stripe Integration Stub
 * Replace with real Stripe SDK calls when ready.
 * Environment variable: STRIPE_SECRET_KEY
 */

export type StripeSubscription = {
  customerId: string;
  subscriptionId: string;
  plan: "pro" | "scale";
  status: "active" | "past_due" | "canceled" | "trialing";
  currentPeriodEnd: Date;
};

export type StripeCheckoutSession = {
  url: string;
  sessionId: string;
};

/** Create a Stripe checkout session for upgrading to a paid plan */
export async function createCheckoutSession(
  plan: "pro" | "scale",
  successUrl: string,
  cancelUrl: string
): Promise<StripeCheckoutSession> {
  // TODO: replace with real Stripe SDK
  // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  // const session = await stripe.checkout.sessions.create({ ... });
  console.warn("[Stripe stub] createCheckoutSession called — not yet wired to real Stripe.");
  return {
    url: `https://checkout.stripe.com/stub?plan=${plan}`,
    sessionId: `cs_stub_${Date.now()}`,
  };
}

/** Retrieve subscription status for a customer */
export async function getSubscription(customerId: string): Promise<StripeSubscription | null> {
  // TODO: replace with real Stripe SDK
  console.warn("[Stripe stub] getSubscription called for", customerId);
  return null;
}

/** Cancel a Stripe subscription */
export async function cancelSubscription(subscriptionId: string): Promise<boolean> {
  console.warn("[Stripe stub] cancelSubscription called for", subscriptionId);
  return false;
}
