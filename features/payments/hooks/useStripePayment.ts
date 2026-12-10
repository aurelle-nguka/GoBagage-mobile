import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useConfirmPayment } from '@stripe/stripe-react-native'
import { initiatePayment, getPaymentById } from '../api/payments.api'
import type { PaymentDTO } from '../types/payment.types'
import { getApiErrorMessage } from '../../../shared/utils/api.error.utils'
import { useAuthStore } from '../../../store/auth.store'

interface UseStripePaymentResult {
  loading: boolean
  error: string
  pay: (bookingId: string) => Promise<PaymentDTO | null>
  clearError: () => void
}

export function useStripePayment(): UseStripePaymentResult {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { confirmPayment } = useConfirmPayment()

  const pay = async (bookingId: string): Promise<PaymentDTO | null> => {
    setLoading(true)
    setError('')

    try {
      const publishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY
      if (!publishableKey || publishableKey.trim() === '') {
        setError(
          t(
            'payment.errors.stripe_not_configured',
            'Stripe payment is not configured on this device.',
          ),
        )
        return null
      }

      const response = await initiatePayment({
        bookingId: Number(bookingId),
        provider: 'STRIPE',
        currency: 'CAD',
      })

      const clientSecret = response.stripeClientSecret
      if (!clientSecret) {
        setError(
          t(
            'payment.errors.no_client_secret',
            'No client secret received from server.',
          ),
        )
        return null
      }

      const fullName = user
        ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim()
        : undefined

      const { error: stripeError } = await confirmPayment(clientSecret, {
        paymentMethodType: 'Card',
        paymentMethodData: {
          billingDetails: {
            email: user?.email,
            name: fullName || undefined,
          },
        },
      })

      if (stripeError) {
        setError(
          stripeError.message ??
            t(
              'payment.errors.payment_failed',
              'Payment failed. Please try again.',
            ),
        )
        return null
      }

      // Immediately sync payment status with backend (verifies PaymentIntent with Stripe
      // and transitions Payment -> HELD and Booking -> AWAITING_ACCEPTANCE even without webhook)
      try {
        const synced = await getPaymentById(response.paymentId)
        return synced
      } catch {
        return {
          id: response.paymentId,
          bookingId: Number(bookingId),
          amount: response.amountCad,
          amountCad: response.amountCad,
          currency: response.currency,
          provider: 'STRIPE',
          escrowStatus: 'HELD',
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, t))
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    pay,
    clearError: () => setError(''),
  }
}
