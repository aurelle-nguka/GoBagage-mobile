import apiClient from '../../../shared/services/api.client'
import type {
  InitiatePaymentRequest,
  PaymentInitiateResponse,
  PaymentDTO,
  PaymentHistoryPage,
} from '../types/payment.types'

export async function initiatePayment(
  data: InitiatePaymentRequest,
): Promise<PaymentInitiateResponse> {
  const response = await apiClient.post<PaymentInitiateResponse>(
    '/payments/initiate',
    data,
  )
  return response.data
}

export async function getPaymentById(paymentId: number): Promise<PaymentDTO> {
  const response = await apiClient.get<PaymentDTO>(`/payments/${paymentId}`)
  return response.data
}

export const getPayment = getPaymentById

export async function getPaymentHistory(
  page: number = 0,
  size: number = 20,
): Promise<PaymentHistoryPage> {
  const response = await apiClient.get<PaymentHistoryPage>('/payments/history', {
    params: { page, size },
  })
  return response.data
}

export async function refundPayment(
  paymentId: number,
  reason: string,
  amountCad: number,
): Promise<PaymentDTO> {
  const response = await apiClient.post<PaymentDTO>(
    `/payments/${paymentId}/refund`,
    {
      reason,
      amountCad,
    },
  )
  return response.data
}