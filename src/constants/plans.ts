export const PLANS = {
  free: {
    name: 'Free',
    price: { monthly: 0, yearly: 0, currency: 'INR' },
    limits: { maxTemplates: 10, maxMembers: 2, maxExportsMo: 50 },
  },
  pro: {
    name: 'Pro',
    price: { monthly: 99900, yearly: 999900, currency: 'INR' },
    limits: { maxTemplates: 100, maxMembers: 5, maxExportsMo: 500 },
  },
  business: {
    name: 'Business',
    price: { monthly: 299900, yearly: 2999900, currency: 'INR' },
    limits: { maxTemplates: -1, maxMembers: 15, maxExportsMo: -1 },
  },
} as const;

export type PlanSlug = keyof typeof PLANS;
