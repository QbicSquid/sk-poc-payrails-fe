const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000";

async function jsonFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${backendUrl}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Request failed: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  checkout: (body: { successUrl: string; cancelUrl: string }) =>
    jsonFetch<{ url: string; id: string }>("/payment/checkout", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  createPaymentIntent: (body: {
    amount: number;
    companyId: string;
    currency?: string;
    type?: string;
    year?: number;
    month?: number;
    description?: string;
    receiptEmail?: string;
  }) =>
    jsonFetch<{ clientSecret: string; paymentIntentId: string }>("/payment/intent", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  recordPayment: (body: {
    companyId: string;
    amount: number;
    year: number;
    month: number;
    paymentIntentId?: string;
    type?: string;
    description?: string;
  }) =>
    jsonFetch<Record<string, unknown>>("/payment/record", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  listCompanies: () => jsonFetch<{ companyId: string }[]>("/pricing/company-pricing?all=true"),

  getCompanyPricing: (companyId: string) =>
    jsonFetch<Record<string, unknown> | null>(`/pricing/company-pricing?companyId=${companyId}`),

  updateCompanyPricing: (companyId: string, data: Record<string, unknown> | null | undefined) =>
    jsonFetch<Record<string, unknown>>(`/pricing/company-pricing/update?companyId=${companyId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  listPayments: (companyId: string) =>
    jsonFetch<unknown[]>(`/pricing/payments?companyId=${companyId}`),

  monthlyDue: (params: {
    companyId: string;
    year: number;
    month: number;
    countingMode?: string;
  }) =>
    jsonFetch<Record<string, unknown>>(
      `/pricing/monthly-due?companyId=${params.companyId}&year=${params.year}&month=${params.month}${
        params.countingMode ? `&countingMode=${params.countingMode}` : ""
      }`,
    ),

  listSimulations: () =>
    jsonFetch<
      {
        id: string;
        name: string;
        type: string;
        costPerAttempt: string;
        role: { id: string; companyId: string };
      }[]
    >('/pricing/simulations'),

  updateSimulationCost: (id: string, costPerAttempt: number) =>
    jsonFetch<Record<string, unknown>>(`/pricing/simulations/${id}/cost`, {
      method: 'POST',
      body: JSON.stringify({ costPerAttempt }),
    }),
};

