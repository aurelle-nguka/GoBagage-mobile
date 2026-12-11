import { useCallback, useEffect, useState } from 'react'
import { AppState, Linking } from 'react-native'
import { useTranslation } from 'react-i18next'
import {
  createStripeOnboardingLink,
  getBalance,
  getMyPayouts,
  getStripeConnectStatus,
  requestPayout,
} from '../api/payouts.api'
import type {
  BalanceResponse,
  PayoutDTO,
  PayoutProvider,
  StripeConnectStatus,
} from '../types/payout.types'
import { getApiErrorMessage } from '../../../shared/utils/api.error.utils'

interface UsePayoutsResult {
  balance: BalanceResponse | null
  payouts: PayoutDTO[]
  stripeStatus: StripeConnectStatus | null
  loading: boolean
  submitting: boolean
  connectingStripe: boolean
  error: string
  lastResult: PayoutDTO | null
  refresh: () => void
  connectStripe: () => Promise<void>
  submit: (
    amountCad: number,
    provider: PayoutProvider,
    destinationPhone?: string,
    destinationDetails?: string,
  ) => Promise<boolean>
  clearResult: () => void
}

export function usePayouts(): UsePayoutsResult {
  const { t } = useTranslation()
  const [balance, setBalance] = useState<BalanceResponse | null>(null)
  const [payouts, setPayouts] = useState<PayoutDTO[]>([])
  const [stripeStatus, setStripeStatus] = useState<StripeConnectStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [connectingStripe, setConnectingStripe] = useState(false)
  const [error, setError] = useState('')
  const [lastResult, setLastResult] = useState<PayoutDTO | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [balanceData, payoutsData, stripeData] = await Promise.all([
        getBalance(),
        getMyPayouts(),
        getStripeConnectStatus().catch(() => null),
      ])
      setBalance(balanceData)
      setPayouts(payoutsData)
      if (stripeData) setStripeStatus(stripeData)
    } catch (err) {
      setError(getApiErrorMessage(err, t))
    } finally {
      setLoading(false)
    }
  }, [t])

  const refreshStripeStatusOnly = useCallback(async () => {
    try {
      const stripeData = await getStripeConnectStatus()
      setStripeStatus(stripeData)
    } catch {}
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshStripeStatusOnly()
      }
    })
    return () => subscription.remove()
  }, [refreshStripeStatusOnly])

  const connectStripe = async () => {
    setConnectingStripe(true)
    setError('')
    try {
      const { onboardingUrl } = await createStripeOnboardingLink()
      await Linking.openURL(onboardingUrl)
    } catch (err) {
      setError(getApiErrorMessage(err, t))
    } finally {
      setConnectingStripe(false)
    }
  }

  const submit = async (
    amountCad: number,
    provider: PayoutProvider,
    destinationPhone?: string,
    destinationDetails?: string,
  ): Promise<boolean> => {
    setSubmitting(true)
    setError('')
    setLastResult(null)
    try {
      const result = await requestPayout({ amountCad, provider, destinationPhone, destinationDetails })
      setLastResult(result)
      await load()
      return result.status === 'COMPLETED' || result.status === 'PENDING'
    } catch (err) {
      setError(getApiErrorMessage(err, t))
      return false
    } finally {
      setSubmitting(false)
    }
  }

  const clearResult = () => setLastResult(null)

  return {
    balance,
    payouts,
    stripeStatus,
    loading,
    submitting,
    connectingStripe,
    error,
    lastResult,
    refresh: load,
    connectStripe,
    submit,
    clearResult,
  }
}
