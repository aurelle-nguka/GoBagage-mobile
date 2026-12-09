import { useState, useRef, useCallback, useEffect } from 'react'
import {
  initiatePayment as apiInitiatePayment,
  getPaymentById,
} from '../api/payments.api'
import type {
  PaymentProvider,
  PaymentEscrowStatus,
  PaymentInitiateResponse,
  PaymentDTO,
  InitiatePaymentRequest,
} from '../types/payment.types'

interface InitiatePaymentOptions {
  bookingId: number
  provider: PaymentProvider
  mobileMoneyPhone?: string
  currency?: string
}

export function useInitiatePayment() {
  const [loading, setLoading] = useState(false)
  const [isPolling, setIsPolling] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentData, setPaymentData] =
    useState<PaymentInitiateResponse | null>(null)
  const [escrowStatus, setEscrowStatus] =
    useState<PaymentEscrowStatus | null>(null)

  const pollingTimerRef = useRef<any>(null)
  const maxAttemptsRef = useRef<number>(60) // 60 attempts x 3s = 3 minutes max
  const attemptsCountRef = useRef<number>(0)

  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current)
      pollingTimerRef.current = null
    }
    setIsPolling(false)
  }, [])

  useEffect(() => {
    return () => {
      stopPolling()
    }
  }, [stopPolling])

  const pollStatus = useCallback(
    (
      paymentId: number,
      onSuccess?: (payment: PaymentDTO) => void,
      onFailure?: (errorMsg: string) => void,
    ) => {
      stopPolling()
      setIsPolling(true)
      attemptsCountRef.current = 0

      pollingTimerRef.current = setInterval(async () => {
        attemptsCountRef.current += 1

        try {
          const current = await getPaymentById(paymentId)
          setEscrowStatus(current.escrowStatus)

          if (current.escrowStatus === 'HELD') {
            stopPolling()
            onSuccess?.(current)
          } else if (
            current.escrowStatus === 'FAILED' ||
            current.escrowStatus === 'REFUNDED'
          ) {
            stopPolling()
            const msg =
              'Le paiement a échoué ou a été refusé. Veuillez réessayer.'
            setError(msg)
            onFailure?.(msg)
          } else if (attemptsCountRef.current >= maxAttemptsRef.current) {
            stopPolling()
            const msg =
              'Délai de validation dépassé. Si vous avez validé le prompt USSD, vérifiez votre statut.'
            setError(msg)
            onFailure?.(msg)
          }
        } catch (err: any) {
          // If network hiccups during polling, don't stop immediately unless max reached
          if (attemptsCountRef.current >= maxAttemptsRef.current) {
            stopPolling()
            const msg =
              err?.response?.data?.message ||
              'Impossible de vérifier le statut du paiement.'
            setError(msg)
            onFailure?.(msg)
          }
        }
      }, 3000)
    },
    [stopPolling],
  )

  const checkStatusOnce = useCallback(
    async (paymentId?: number): Promise<PaymentDTO | null> => {
      const idToCheck = paymentId || paymentData?.paymentId
      if (!idToCheck) return null

      try {
        setLoading(true)
        const current = await getPaymentById(idToCheck)
        setEscrowStatus(current.escrowStatus)
        if (current.escrowStatus === 'HELD') {
          stopPolling()
        }
        return current
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            'Erreur lors de la vérification du statut.',
        )
        return null
      } finally {
        setLoading(false)
      }
    },
    [paymentData, stopPolling],
  )

  const initiate = useCallback(
    async (
      options: InitiatePaymentOptions,
      callbacks?: {
        onSuccess?: (payment: PaymentDTO) => void
        onFailure?: (errorMsg: string) => void
      },
    ): Promise<PaymentInitiateResponse | null> => {
      try {
        setLoading(true)
        setError(null)

        const request: InitiatePaymentRequest = {
          bookingId: options.bookingId,
          provider: options.provider,
          currency: options.currency || 'CAD',
          mobileMoneyPhone: options.mobileMoneyPhone,
        }

        const response = await apiInitiatePayment(request)
        setPaymentData(response)
        setEscrowStatus(response.status)

        // If already HELD (e.g. instant or test environment)
        if (response.status === 'HELD') {
          callbacks?.onSuccess?.({
            id: response.paymentId,
            bookingId: options.bookingId,
            amount: response.amountCad,
            amountCad: response.amountCad,
            currency: response.currency,
            provider: response.provider,
            escrowStatus: response.status,
          })
          return response
        }

        // If Mobile Money, start polling for USSD / Campay completion
        if (
          options.provider === 'MTN' ||
          options.provider === 'ORANGE' ||
          options.provider === 'MTN_MOMO' ||
          options.provider === 'ORANGE_MONEY'
        ) {
          pollStatus(response.paymentId, callbacks?.onSuccess, callbacks?.onFailure)
        }

        return response
      } catch (err: any) {
        const errorMsg =
          err?.response?.data?.message ||
          'Une erreur est survenue lors de l’initialisation du paiement.'
        setError(errorMsg)
        callbacks?.onFailure?.(errorMsg)
        return null
      } finally {
        setLoading(false)
      }
    },
    [pollStatus],
  )

  return {
    loading,
    isPolling,
    error,
    paymentData,
    escrowStatus,
    initiate,
    pollStatus,
    checkStatusOnce,
    stopPolling,
    setError,
  }
}
