export type PaymentProvider = 'MTN' | 'ORANGE' | 'STRIPE' | 'INTERAC' | 'MTN_MOMO' | 'ORANGE_MONEY'

export type PaymentEscrowStatus =
  | 'INITIATED'
  | 'HELD'
  | 'RELEASED'
  | 'REFUNDED'
  | 'FAILED'

export type PaymentCurrency = 'CAD' | 'USD' | 'EUR' | 'XAF'

export interface InitiatePaymentRequest {
  bookingId: number
  provider: PaymentProvider
  currency?: PaymentCurrency | string
  mobileMoneyPhone?: string
  returnUrl?: string
  cancelUrl?: string
}

export interface PaymentInitiateResponse {
  paymentId: number
  provider: PaymentProvider
  status: PaymentEscrowStatus
  amountCad: number
  currency: string
  stripeClientSecret?: string | null
  redirectUrl?: string | null
  expiresAt?: string | null
}

export interface PaymentDTO {
  id: number
  bookingId: number
  amount: number
  amountCad?: number
  currency: string
  provider: PaymentProvider
  escrowStatus: PaymentEscrowStatus
  providerPaymentId?: string | null
  heldAt?: string | null
  releasedAt?: string | null
  refundedAt?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export interface PaymentHistoryItem {
  id: number
  bookingId: number
  amount: number
  currency: string
  provider: PaymentProvider
  escrowStatus: PaymentEscrowStatus
  createdAt: string
}

export interface PaymentHistoryPage {
  content: PaymentHistoryItem[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

// Backward compatibility helper types
export type EscrowStatus = PaymentEscrowStatus
export type Payment = PaymentDTO
export type InitiatePaymentDto = InitiatePaymentRequest