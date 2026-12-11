import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ArrowLeft, Lock } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { CardField } from '@stripe/stripe-react-native'
import type { PaymentProvider, PaymentDTO } from '../types/payment.types'
import {
  calculateCommission,
  formatCAD,
} from '../../../shared/utils/currency.utils'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../../theme'
import { EscrowBadge } from '../components/EscrowBadge'
import { PaymentMethodSelector } from '../components/PaymentMethodSelector'
import { TripSummaryCard } from '../components/TripSummaryCard'
import { OrderSummary } from '../components/OrderSummary'
import { MobileMoneyPhoneInput } from '../components/MobileMoneyPhoneInput'
import { PaymentWaitingModal } from '../components/PaymentWaitingModal'
import { PrimaryButton } from '../../../shared/components/ui/PrimaryButton'
import { ErrorBanner } from '../../../shared/components/feedback/ErrorBanner'
import { useInitiatePayment } from '../hooks/useInitiatePayment'
import { useStripePayment } from '../hooks/useStripePayment'

interface PaymentScreenProps {
  bookingId: string | number
  from: string
  to: string
  travelerName: string
  departureDate: string
  weightKg: number
  pricePerKg: number
  onBack: () => void
  onSuccess: (payment: any) => void
}

export function PaymentScreen({
  bookingId,
  from,
  to,
  travelerName,
  departureDate,
  weightKg,
  pricePerKg,
  onBack,
  onSuccess,
}: PaymentScreenProps) {
  const { t } = useTranslation()
  const numericBookingId =
    typeof bookingId === 'string' ? parseInt(bookingId, 10) : bookingId

  const [selectedMethod, setSelectedMethod] = useState<PaymentProvider>('MTN')
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState('')
  const [isPhoneValid, setIsPhoneValid] = useState(false)
  const [phoneError, setPhoneError] = useState<string | undefined>()
  const [cardComplete, setCardComplete] = useState(false)
  const [isWaitingModalVisible, setIsWaitingModalVisible] = useState(false)

  // Mobile Money Hook
  const {
    loading: mobileLoading,
    isPolling,
    error: mobileError,
    paymentData,
    initiate,
    checkStatusOnce,
    stopPolling,
    setError: setMobileError,
  } = useInitiatePayment()

  // Stripe Hook (for card payments)
  const {
    loading: stripeLoading,
    error: stripeError,
    pay: payWithStripe,
    clearError: clearStripeError,
  } = useStripePayment()

  const subtotalBase = weightKg * pricePerKg
  const { subtotal, commission, total } = calculateCommission(subtotalBase)

  const isMobileMoney =
    selectedMethod === 'MTN' ||
    selectedMethod === 'ORANGE' ||
    selectedMethod === 'MTN_MOMO' ||
    selectedMethod === 'ORANGE_MONEY'

  const handlePhoneChange = (fullE164: string, isValid: boolean) => {
    setMobileMoneyPhone(fullE164)
    setIsPhoneValid(isValid)
    if (phoneError && isValid) {
      setPhoneError(undefined)
    }
  }

  const handlePay = async () => {
    setMobileError(null)

    if (isMobileMoney) {
      if (!mobileMoneyPhone || !isPhoneValid) {
        setPhoneError(
          t(
            'payment.phone_required_msg',
            'Veuillez entrer un numéro de téléphone valide.',
          ),
        )
        return
      }

      setIsWaitingModalVisible(true)

      const response = await initiate(
        {
          bookingId: numericBookingId,
          provider: selectedMethod,
          mobileMoneyPhone,
          currency: 'CAD',
        },
        {
          onSuccess: (payment: PaymentDTO) => {
            setIsWaitingModalVisible(false)
            Alert.alert(
              t('payment.success', 'Paiement sécurisé !'),
              t(
                'payment.success_subtitle',
                'Vos fonds sont désormais sous séquestre GoBagage. Le voyageur a été notifié.',
              ),
              [
                {
                  text: t('common.continue', 'Continuer'),
                  onPress: () => onSuccess(payment),
                },
              ],
            )
          },
          onFailure: (errMsg: string) => {
            setIsWaitingModalVisible(false)
            Alert.alert(
              t('common.error', 'Erreur'),
              errMsg || t('payment.failed_generic', 'Le paiement Mobile Money a échoué.'),
            )
          },
        },
      )

      if (!response) {
        setIsWaitingModalVisible(false)
      }
    } else if (selectedMethod === 'STRIPE') {
      if (!cardComplete) {
        Alert.alert(
          t('payment.card_incomplete', 'Carte incomplète'),
          t(
            'payment.card_incomplete_msg',
            'Veuillez renseigner tous les détails de votre carte bancaire.',
          ),
        )
        return
      }

      const payment = await payWithStripe(String(bookingId))
      if (payment) {
        Alert.alert(
          t('payment.success', 'Paiement sécurisé !'),
          t('payment.success_subtitle', 'Vos fonds sont sous séquestre GoBagage.'),
          [
            {
              text: t('common.continue', 'Continuer'),
              onPress: () => onSuccess(payment),
            },
          ],
        )
      }
    } else if (selectedMethod === 'INTERAC') {
      Alert.alert(
        'Interac e-Transfer',
        t(
          'payment.notify_note',
          'Les instructions de virement e-Transfer vous seront transmises par e-mail.',
        ),
      )
    }
  }

  const handleCancelWaiting = () => {
    stopPolling()
    setIsWaitingModalVisible(false)
  }

  const handleCheckStatus = async () => {
    const payment = await checkStatusOnce()
    if (payment?.escrowStatus === 'HELD') {
      setIsWaitingModalVisible(false)
      Alert.alert(
        t('payment.success', 'Paiement confirmé !'),
        t('payment.success_subtitle', 'Vos fonds sont sécurisés sous séquestre.'),
        [{ text: t('common.continue', 'Continuer'), onPress: () => onSuccess(payment) }],
      )
    }
  }

  const currentError = mobileError || stripeError
  const isLoading = mobileLoading || stripeLoading

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ArrowLeft size={22} color={Colors.foreground} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>
            {t('payment.title', 'Paiement sécurisé')}
          </Text>
          <View style={styles.sslRow}>
            <Lock size={12} color={Colors.primary} />
            <Text style={styles.sslText}>
              {t('payment.ssl', 'Séquestre garanti GoBagage')}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Trip & Price Summary */}
        <TripSummaryCard
          from={from}
          to={to}
          travelerName={travelerName}
          departureDate={departureDate}
          weightKg={weightKg}
          pricePerKg={pricePerKg}
          subtotal={subtotal}
          commission={commission}
          total={total}
        />

        {/* Escrow Guarantee Banner */}
        <EscrowBadge />

        {/* Payment Method Selector */}
        <Text style={styles.sectionTitle}>
          {t('payment.method', 'Moyen de paiement')}
        </Text>
        <PaymentMethodSelector
          selected={selectedMethod}
          onSelect={(method) => {
            setSelectedMethod(method)
            setMobileError(null)
            clearStripeError()
          }}
        />

        {/* Mobile Money Phone Input */}
        {isMobileMoney && (
          <View style={styles.momoCard}>
            <MobileMoneyPhoneInput
              provider={selectedMethod}
              value={mobileMoneyPhone}
              onChange={handlePhoneChange}
              error={phoneError}
            />
          </View>
        )}

        {/* Stripe Card Field */}
        {selectedMethod === 'STRIPE' && (
          <View style={styles.cardSection}>
            <Text style={styles.cardLabel}>
              {t('payment.card_details', 'Informations de la carte')}
            </Text>
            <CardField
              postalCodeEnabled={false}
              placeholders={{ number: '4242 4242 4242 4242' }}
              cardStyle={{
                backgroundColor: Colors.white,
                textColor: Colors.foreground,
                placeholderColor: '#9ca3af',
                borderRadius: 12,
                borderWidth: 1.5,
                borderColor: '#e5e7eb',
                fontSize: 16,
              }}
              style={styles.cardField}
              onCardChange={(cardDetails) => {
                setCardComplete(cardDetails.complete)
              }}
            />
            {!cardComplete && (
              <Text style={styles.cardHint}>
                {t(
                  'payment.card_hint',
                  'Numéro de carte, date d’expiration et cryptogramme (CVC)',
                )}
              </Text>
            )}
            <View style={styles.securityRow}>
              <Lock size={12} color='#9ca3af' />
              <Text style={styles.securityText}>
                {t(
                  'payment.security_text',
                  'Vos coordonnées bancaires sont chiffrées de bout en bout par Stripe.',
                )}
              </Text>
            </View>
          </View>
        )}

        {/* Interac notice */}
        {selectedMethod === 'INTERAC' && (
          <View style={styles.interacBox}>
            <Text style={styles.interacText}>
              🍁 Virement Interac e-Transfer depuis votre application bancaire
              canadienne (RBC, Desjardins, TD, BMO, Scotiabank).
            </Text>
          </View>
        )}

        {/* Error Display */}
        {currentError ? <ErrorBanner message={currentError} /> : null}

        {/* Pay Button */}
        <PrimaryButton
          label={t('payment.pay', 'Payer {{amount}}', {
            amount: formatCAD(total),
          })}
          loadingLabel={t('payment.processing', 'Initialisation du paiement...')}
          loading={isLoading}
          onPress={handlePay}
          style={styles.payButton}
        />

        <Text style={styles.footerText}>
          {t(
            'payment.footer',
            'Protection Acheteur GoBagage · Fonds bloqués jusqu’à réception du colis',
          )}
        </Text>
      </ScrollView>

      {/* Mobile Money USSD Waiting Modal */}
      <PaymentWaitingModal
        visible={isWaitingModalVisible}
        provider={selectedMethod}
        phone={mobileMoneyPhone}
        amountCad={total}
        onCancel={handleCancelWaiting}
        onCheckStatus={handleCheckStatus}
        isChecking={isPolling || mobileLoading}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  sslRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sslText: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing[4], paddingVertical: Spacing[4] },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.mutedForeground,
    marginBottom: Spacing[3],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  momoCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing[4],
    marginBottom: Spacing[4],
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardSection: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing[4],
    marginBottom: Spacing[4],
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: Spacing[2],
  },
  cardField: {
    width: '100%',
    height: 52,
    borderRadius: Radius.xl,
  },
  cardHint: {
    fontSize: FontSize.xs,
    color: '#9ca3af',
    marginTop: Spacing[2],
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing[2],
    marginTop: Spacing[3],
    paddingTop: Spacing[3],
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  securityText: {
    flex: 1,
    fontSize: FontSize.xs,
    color: '#9ca3af',
    lineHeight: FontSize.xs * 1.5,
  },
  interacBox: {
    backgroundColor: '#fffbeb',
    borderRadius: Radius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[4],
    borderWidth: 1,
    borderColor: '#fef3c7',
  },
  interacText: {
    fontSize: FontSize.sm,
    color: '#92400e',
    lineHeight: FontSize.sm * 1.5,
  },
  payButton: {
    marginBottom: Spacing[3],
    marginTop: Spacing[2],
    shadowColor: Colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  footerText: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    color: '#9ca3af',
    marginBottom: Spacing[6],
    paddingHorizontal: Spacing[2],
  },
})
