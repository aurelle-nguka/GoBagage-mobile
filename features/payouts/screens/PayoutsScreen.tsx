import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  ArrowLeft,
  Wallet,
  Smartphone,
  Landmark,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  RefreshCw,
} from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../../theme'
import { PrimaryButton } from '../../../shared/components/ui/PrimaryButton'
import { ErrorBanner } from '../../../shared/components/feedback/ErrorBanner'
import { convertCadToXaf, formatCAD, formatXAF } from '../../../shared/utils/currency.utils'
import { usePayouts } from '../hooks/usePayouts'
import type { PayoutDTO, PayoutProvider, PayoutStatus } from '../types/payout.types'

interface PayoutsScreenProps {
  onBack: () => void
}

const PROVIDERS: { id: PayoutProvider; labelKey: string; fallback: string; needsPhone: boolean }[] = [
  { id: 'ORANGE', labelKey: 'payouts.provider_orange', fallback: 'Orange Money', needsPhone: true },
  { id: 'MTN', labelKey: 'payouts.provider_mtn', fallback: 'MTN MoMo', needsPhone: true },
  { id: 'BANK_TRANSFER', labelKey: 'payouts.provider_bank', fallback: 'Bank transfer (Stripe)', needsPhone: false },
]

const STATUS_COLORS: Record<PayoutStatus, string> = {
  PENDING: Colors.warning,
  PROCESSING: Colors.warning,
  COMPLETED: Colors.primary,
  FAILED: Colors.destructive,
}

export function PayoutsScreen({ onBack }: PayoutsScreenProps) {
  const { t, i18n } = useTranslation()
  const {
    balance,
    payouts,
    stripeStatus,
    loading,
    submitting,
    connectingStripe,
    error,
    lastResult,
    refresh,
    connectStripe,
    submit,
    clearResult,
  } = usePayouts()
  const [amount, setAmount] = useState('')
  const [provider, setProvider] = useState<PayoutProvider>('ORANGE')
  const [phone, setPhone] = useState('')

  const selectedProvider = PROVIDERS.find((p) => p.id === provider) ?? PROVIDERS[0]
  const stripeReady = !!stripeStatus?.payoutsEnabled

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' }).format(
      new Date(iso),
    )

  const statusLabel = (status: PayoutStatus) => {
    switch (status) {
      case 'PENDING': return t('payouts.status_pending', 'Pending')
      case 'PROCESSING': return t('payouts.status_processing', 'Processing')
      case 'COMPLETED': return t('payouts.status_completed', 'Completed')
      case 'FAILED': return t('payouts.status_failed', 'Failed')
    }
  }

  const providerLabel = (id: PayoutProvider) => {
    const entry = PROVIDERS.find((p) => p.id === id)
    if (entry) return t(entry.labelKey, entry.fallback)
    if (id === 'INTERAC') return t('payouts.provider_interac', 'Interac')
    return id
  }

  const handleSubmit = async () => {
    if (submitting) return
    clearResult()
    const numericAmount = Number(amount)
    const maxAvailable = balance?.availableCad ?? 0
    if (!numericAmount || numericAmount <= 0 || numericAmount > maxAvailable) return
    if (selectedProvider.needsPhone && !phone.trim()) return
    if (!selectedProvider.needsPhone && !stripeReady) return

    const ok = await submit(
      numericAmount,
      provider,
      selectedProvider.needsPhone ? phone.trim() : undefined,
      undefined,
    )
    if (ok) {
      setAmount('')
      setPhone('')
    }
  }

  const numericAmount = Number(amount)
  const canSubmit =
    !submitting &&
    !!numericAmount &&
    numericAmount > 0 &&
    numericAmount <= (balance?.availableCad ?? 0) &&
    (selectedProvider.needsPhone ? !!phone.trim() : stripeReady)

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size='large' color={Colors.primary} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <ArrowLeft size={22} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('payouts.title', 'My Earnings')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {error ? <ErrorBanner message={error} /> : null}

        <View style={styles.balanceCard}>
          <Wallet size={26} color='#FFD600' />
          <Text style={styles.balanceLabel}>{t('payouts.balance_available', 'Available balance')}</Text>
          <Text style={styles.balanceAmount}>{formatCAD(balance?.availableCad ?? 0)}</Text>
          <Text style={styles.balanceXaf}>
            ≈ {formatXAF(convertCadToXaf(balance?.availableCad ?? 0))}
          </Text>
        </View>

        {lastResult && (
          <View
            style={[
              styles.resultBanner,
              {
                backgroundColor:
                  lastResult.status === 'COMPLETED'
                    ? '#e8faf0'
                    : lastResult.status === 'PENDING'
                      ? '#fffbeb'
                      : '#fef2f2',
              },
            ]}
          >
            {lastResult.status === 'COMPLETED' ? (
              <CheckCircle2 size={18} color={Colors.primary} />
            ) : lastResult.status === 'PENDING' ? (
              <Clock size={18} color={Colors.warning} />
            ) : (
              <XCircle size={18} color={Colors.destructive} />
            )}
            <Text style={styles.resultText}>
              {lastResult.status === 'COMPLETED'
                ? t('payouts.success_message', 'Payout of {{amount}} sent successfully', {
                    amount: formatCAD(lastResult.amountCad),
                  })
                : lastResult.status === 'PENDING'
                  ? t(
                      'payouts.pending_message',
                      'Withdrawal request of {{amount}} submitted and pending processing',
                      { amount: formatCAD(lastResult.amountCad) },
                    )
                  : t('payouts.failure_message', 'Payout failed: {{reason}}', {
                      reason: lastResult.failureReason ?? '',
                    })}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('payouts.amount_label', 'Amount to withdraw (CAD)')}</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder={t('payouts.amount_placeholder', '0.00')}
            placeholderTextColor='#9ca3af'
            keyboardType='decimal-pad'
            style={styles.input}
          />
          {selectedProvider.needsPhone && Number(amount) > 0 ? (
            <Text style={styles.xafHint}>
              ≈ {formatXAF(convertCadToXaf(Number(amount)))}
            </Text>
          ) : null}

          <Text style={[styles.sectionLabel, { marginTop: Spacing[4] }]}>
            {t('payouts.provider_label', 'Choose a withdrawal method')}
          </Text>
          <View style={styles.providerGrid}>
            {PROVIDERS.map(({ id, labelKey, fallback, needsPhone }) => {
              const isSelected = id === provider
              const Icon = needsPhone ? Smartphone : Landmark
              return (
                <TouchableOpacity
                  key={id}
                  style={[styles.providerChip, isSelected && styles.providerChipActive]}
                  onPress={() => setProvider(id)}
                  activeOpacity={0.85}
                >
                  <Icon size={16} color={isSelected ? Colors.white : Colors.foreground} />
                  <Text style={[styles.providerLabel, isSelected && styles.providerLabelActive]}>
                    {t(labelKey, fallback)}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>

          {selectedProvider.needsPhone ? (
            <>
              <Text style={[styles.sectionLabel, { marginTop: Spacing[4] }]}>
                {t('payouts.phone_label', 'Phone number')}
              </Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder={t('payouts.phone_placeholder', '+237 6XX XXX XXX')}
                placeholderTextColor='#9ca3af'
                keyboardType='phone-pad'
                style={styles.input}
              />
            </>
          ) : stripeReady ? (
            <View style={styles.stripeConnectedBox}>
              <CheckCircle2 size={18} color={Colors.primary} />
              <Text style={styles.stripeConnectedText}>
                {t(
                  'payouts.stripe_connected',
                  'Stripe bank account connected — automatic payouts enabled.',
                )}
              </Text>
            </View>
          ) : (
            <View style={styles.stripeConnectCard}>
              <Text style={styles.stripeConnectTitle}>
                {stripeStatus?.connected
                  ? t('payouts.stripe_incomplete_title', 'Finish your Stripe setup')
                  : t('payouts.stripe_connect_title', 'Connect your bank account')}
              </Text>
              <Text style={styles.stripeConnectDesc}>
                {t(
                  'payouts.stripe_connect_desc',
                  'Link your bank account once via Stripe to receive automatic withdrawals with no manual approval.',
                )}
              </Text>
              <TouchableOpacity
                style={styles.stripeConnectBtn}
                onPress={connectStripe}
                disabled={connectingStripe}
                activeOpacity={0.85}
              >
                {connectingStripe ? (
                  <ActivityIndicator size='small' color={Colors.white} />
                ) : (
                  <>
                    <ExternalLink size={16} color={Colors.white} />
                    <Text style={styles.stripeConnectBtnText}>
                      {stripeStatus?.connected
                        ? t('payouts.stripe_continue_btn', 'Continue Stripe setup')
                        : t('payouts.stripe_connect_btn', 'Connect with Stripe')}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.refreshLink} onPress={refresh} activeOpacity={0.7}>
                <RefreshCw size={13} color={Colors.mutedForeground} />
                <Text style={styles.refreshLinkText}>
                  {t('payouts.stripe_refresh_status', 'Refresh status')}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <PrimaryButton
            label={t('payouts.withdraw_button', 'Withdraw')}
            loadingLabel={t('payment.processing')}
            loading={submitting}
            disabled={!canSubmit}
            onPress={handleSubmit}
            style={{ marginTop: Spacing[4] }}
          />
        </View>

        <Text style={styles.sectionTitleStandalone}>{t('payouts.history_title', 'Withdrawal history')}</Text>
        {payouts.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyText}>{t('payouts.no_history', 'No withdrawals yet')}</Text>
          </View>
        ) : (
          payouts.map((payout: PayoutDTO) => (
            <View key={payout.id} style={styles.historyRow}>
              <View style={styles.historyInfo}>
                <Text style={styles.historyAmount}>{formatCAD(payout.amountCad)}</Text>
                <Text style={styles.historyMeta}>
                  {providerLabel(payout.provider)} · {formatDate(payout.requestedAt)}
                </Text>
                {payout.status === 'FAILED' && payout.failureReason && (
                  <Text style={styles.historyFailureReason}>{payout.failureReason}</Text>
                )}
                {(payout.status === 'COMPLETED' || payout.status === 'PENDING') && payout.reference && (
                  <Text style={styles.historyReference}>{payout.reference}</Text>
                )}
              </View>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[payout.status] }]}>
                <Text style={styles.statusBadgeText}>{statusLabel(payout.status)}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.foreground },
  scrollContent: { paddingHorizontal: Spacing[5], paddingVertical: Spacing[5] },
  balanceCard: {
    backgroundColor: '#2C3E50',
    borderRadius: Radius['2xl'],
    padding: Spacing[6],
    alignItems: 'center',
    marginBottom: Spacing[4],
    gap: 4,
  },
  balanceLabel: { fontSize: FontSize.base, color: 'rgba(255,255,255,0.8)', marginTop: Spacing[2] },
  balanceAmount: { fontSize: FontSize['3xl'], fontWeight: FontWeight.bold, color: Colors.white },
  balanceXaf: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  xafHint: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold, marginTop: Spacing[1] },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing[2],
    borderRadius: Radius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[4],
  },
  resultText: { flex: 1, fontSize: FontSize.sm, color: Colors.foreground, lineHeight: FontSize.sm * 1.5 },
  section: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing[4],
    marginBottom: Spacing[4],
  },
  sectionLabel: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.foreground, marginBottom: Spacing[2] },
  input: {
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    borderColor: Colors.transparent,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
    fontSize: FontSize.md,
    color: Colors.foreground,
  },
  providerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2] },
  providerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: Radius.xl,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[3],
  },
  providerChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  providerLabel: { fontSize: FontSize.sm, color: Colors.foreground, fontWeight: FontWeight.medium },
  providerLabelActive: { color: Colors.white, fontWeight: FontWeight.bold },
  stripeConnectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    backgroundColor: '#e8faf0',
    borderRadius: Radius.xl,
    padding: Spacing[3],
    marginTop: Spacing[4],
  },
  stripeConnectedText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.foreground,
    fontWeight: FontWeight.medium,
  },
  stripeConnectCard: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: Radius.xl,
    padding: Spacing[4],
    marginTop: Spacing[4],
    gap: Spacing[2],
  },
  stripeConnectTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  stripeConnectDesc: {
    fontSize: FontSize.sm,
    color: Colors.mutedForeground,
    lineHeight: FontSize.sm * 1.45,
  },
  stripeConnectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[2],
    backgroundColor: '#635BFF',
    borderRadius: Radius.xl,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[4],
    marginTop: Spacing[1],
  },
  stripeConnectBtnText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  refreshLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: Spacing[1],
  },
  refreshLinkText: {
    fontSize: FontSize.xs,
    color: Colors.mutedForeground,
  },
  sectionTitleStandalone: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: Spacing[3],
  },
  emptyHistory: { alignItems: 'center', paddingVertical: Spacing[6] },
  emptyText: { color: '#9ca3af', fontSize: FontSize.base },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing[4],
    marginBottom: Spacing[3],
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  historyInfo: { flex: 1 },
  historyAmount: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.foreground },
  historyMeta: { fontSize: FontSize.sm, color: Colors.mutedForeground, marginTop: 2 },
  historyFailureReason: { fontSize: FontSize.xs, color: Colors.destructive, marginTop: 2 },
  historyReference: { fontSize: FontSize.xs, color: '#9ca3af', marginTop: 2 },
  statusBadge: {
    paddingHorizontal: Spacing[3],
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  statusBadgeText: { color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold },
})
