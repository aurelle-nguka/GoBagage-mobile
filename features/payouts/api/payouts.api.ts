import apiClient from '../../../shared/services/api.client';
import type {
  BalanceResponse,
  PayoutDTO,
  RequestPayoutRequest,
  StripeConnectStatus,
  StripeOnboardingResponse,
} from '../types/payout.types';

export async function getBalance(): Promise<BalanceResponse> {
  const response = await apiClient.get<BalanceResponse>('/payouts/balance');
  return response.data;
}

export async function requestPayout(data: RequestPayoutRequest): Promise<PayoutDTO> {
  const response = await apiClient.post<PayoutDTO>('/payouts', data);
  return response.data;
}

export async function getMyPayouts(): Promise<PayoutDTO[]> {
  const response = await apiClient.get<PayoutDTO[]>('/payouts');
  return response.data;
}

export async function getStripeConnectStatus(): Promise<StripeConnectStatus> {
  const response = await apiClient.get<StripeConnectStatus>('/payouts/stripe/status');
  return response.data;
}

export async function createStripeOnboardingLink(country = 'CA'): Promise<StripeOnboardingResponse> {
  const response = await apiClient.post<StripeOnboardingResponse>('/payouts/stripe/onboard', { country });
  return response.data;
}
