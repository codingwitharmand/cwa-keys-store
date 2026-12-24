/**
 * Client for the Spring Boot orders API.
 *
 * Requests go to the relative path /api/orders. In development, Vite proxies
 * /api to http://localhost:8080 (see vite.config.ts).
 *
 * The request carries customer details, the product ID and the quantity only.
 * No price is sent: the server determines the price and the order total.
 */

export interface CustomerDetails {
  customerName: string
  email: string
  deliveryAddress: string
}

export interface OrderRequest extends CustomerDetails {
  productId: string
  quantity: number
}

/** What the confirmation screen shows, normalised from the server response. */
export interface OrderConfirmation {
  orderId?: string
  status?: string
  quantity: number
  unitPrice?: number
  total?: number
  currency?: string
  customerName: string
  email: string
  deliveryAddress: string
}

export class OrderError extends Error {
  readonly fieldErrors: Record<string, string>
  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'OrderError'
    this.fieldErrors = fieldErrors
  }
}

type Json = Record<string, unknown>

const pick = (obj: Json, ...keys: string[]): unknown => {
  for (const key of keys) if (obj[key] !== undefined && obj[key] !== null) return obj[key]
  return undefined
}

const asNumber = (value: unknown): number | undefined => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value)
  return undefined
}

const asString = (value: unknown): string | undefined =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : undefined

/** Accepts the common shapes a Spring Boot order response may take. */
function toConfirmation(body: Json, request: OrderRequest): OrderConfirmation {
  const items = Array.isArray(body.items) ? (body.items as Json[]) : []
  const firstItem = items[0] ?? {}
  return {
    orderId: asString(pick(body, 'orderId', 'id', 'reference', 'orderNumber')),
    status: asString(pick(body, 'status')),
    quantity: asNumber(pick(body, 'quantity')) ?? asNumber(pick(firstItem, 'quantity')) ?? request.quantity,
    unitPrice: asNumber(pick(body, 'unitPrice', 'price')) ?? asNumber(pick(firstItem, 'unitPrice', 'price')),
    total: asNumber(pick(body, 'total', 'totalAmount', 'orderTotal', 'totalPrice', 'amount')),
    currency: asString(pick(body, 'currency')),
    customerName: request.customerName,
    email: request.email,
    deliveryAddress: request.deliveryAddress,
  }
}

/** Reads Spring's validation error formats (ProblemDetail or a field map). */
function toOrderError(status: number, body: Json | null): OrderError {
  const fieldErrors: Record<string, string> = {}
  const rawErrors = body && (body.errors ?? body.fieldErrors)
  if (Array.isArray(rawErrors)) {
    for (const entry of rawErrors as Json[]) {
      const field = asString(pick(entry, 'field', 'name'))
      const message = asString(pick(entry, 'defaultMessage', 'message'))
      if (field && message) fieldErrors[field] = message
    }
  } else if (rawErrors && typeof rawErrors === 'object') {
    for (const [field, message] of Object.entries(rawErrors as Json)) {
      if (typeof message === 'string') fieldErrors[field] = message
    }
  }

  const serverMessage = body ? asString(pick(body, 'detail', 'message')) : undefined
  if (status >= 500) {
    return new OrderError('The order service ran into a problem. Please try again in a moment.', fieldErrors)
  }
  return new OrderError(serverMessage ?? `The order could not be placed (HTTP ${status}).`, fieldErrors)
}

export async function submitOrder(request: OrderRequest, signal?: AbortSignal): Promise<OrderConfirmation> {
  let response: Response
  try {
    response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(request),
      signal,
    })
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error
    throw new OrderError('The order service could not be reached. Check that the API is running on port 8080.')
  }

  const text = await response.text()
  let body: Json | null = null
  if (text) {
    try {
      body = JSON.parse(text) as Json
    } catch {
      body = null
    }
  }

  // The Vite proxy answers 502/504 with an empty body when the backend is down.
  if ((response.status === 502 || response.status === 504) && !body) {
    throw new OrderError('The order service could not be reached. Check that the API is running on port 8080.')
  }
  if (!response.ok) throw toOrderError(response.status, body)
  return toConfirmation(body ?? {}, request)
}
