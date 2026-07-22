import 'server-only'

export type OrderStatus =
  | 'pending_payment'
  | 'placed'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'cancelled'

// FR-ORD-7: All valid transitions
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ['placed', 'cancelled'],
  placed:          ['preparing', 'cancelled'],
  preparing:       ['ready', 'cancelled'],
  ready:           ['delivered'],
  delivered:       [],  // terminal
  cancelled:       [],  // terminal
}

export function isValidTransition(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  return VALID_TRANSITIONS[from].includes(to)
}

export function getValidNextStatuses(
  current: OrderStatus
): OrderStatus[] {
  return VALID_TRANSITIONS[current]
}

export function isTerminalStatus(status: OrderStatus): boolean {
  return status === 'delivered' || status === 'cancelled'
}

export function canConsumerCancel(status: OrderStatus): boolean {
  return status === 'pending_payment' || status === 'placed'
}

export function canStaffCancel(status: OrderStatus): boolean {
  return status === 'pending_payment' || status === 'placed' || status === 'preparing'
}