/**
 * Display data for the single product sold by the store.
 *
 * The price below is for display only. The backend owns the authoritative
 * price and computes the order total; the frontend never sends a price.
 */
export const PRODUCT = {
  id: 'cwa-keys-01',
  brand: 'CWA-KEYS',
  name: 'CWA-KEYS Developer Edition',
  tagline: 'Built for builders.',
  displayPrice: 149.0,
  currency: 'EUR',
  maxQuantity: 10,
} as const

/** Facts that can be checked against the product photography. */
export const LAYOUT_FACTS = [
  { label: 'Form factor', value: '65% compact layout' },
  { label: 'Layout', value: 'French AZERTY, ISO Enter' },
  { label: 'Navigation', value: 'Arrow cluster, Del · PgUp · PgDn · End column' },
  { label: 'Finish', value: 'Black keycaps, white legends, black case' },
] as const
