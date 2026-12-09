import { useEffect, useState } from 'react'
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { Smartphone, AlertCircle, RefreshCw, X } from 'lucide-react-native'
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../../../theme'
import { formatCAD } from '../../../shared/utils/currency.utils'
import type { PaymentProvider } from '../types/payment.types'

interface PaymentWaitingModalProps {
  visible: boolean
  provider: PaymentProvider
  phone: string
  amountCad: number
  expiresInSeconds?: number
  onCancel: () => void
  onCheckStatus: () => void
  isChecking?: boolean
}

export function PaymentWaitingModal({
  visible,
  provider,
  phone,
  amountCad,
  expiresInSeconds = 120,
  onCancel,
  onCheckStatus,
  isChecking = false,
}: PaymentWaitingModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(expiresInSeconds)

  useEffect(() => {
    if (!visible) {
      setSecondsLeft(expiresInSeconds)
      return
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [visible, expiresInSeconds])

  const providerName =
    provider === 'MTN' || provider === 'MTN_MOMO' ? 'MTN MoMo' : 'Orange Money'

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Smartphone size={28} color={Colors.primary} />
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onCancel}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={20} color='#9ca3af' />
            </TouchableOpacity>
          </View>

          <Text style={styles.title}>Autorisation requise</Text>
          <Text style={styles.subtitle}>
            Une demande de paiement de{' '}
            <Text style={styles.bold}>{formatCAD(amountCad)}</Text> a été
            envoyée sur votre compte {providerName}.
          </Text>

          <View style={styles.instructionBox}>
            <Text style={styles.stepTitle}>
              📱 Sur votre téléphone ({phone}) :
            </Text>
            <Text style={styles.stepText}>
              1. Un message/pop-up est apparu sur votre écran.
            </Text>
            <Text style={styles.stepText}>
              2. Entrez votre code PIN secret {providerName}.
            </Text>
            <Text style={styles.stepText}>
              3. Confirmez le débit pour sécuriser la réservation.
            </Text>
          </View>

          <View style={styles.statusRow}>
            <ActivityIndicator size='small' color={Colors.primary} />
            <Text style={styles.waitingText}>
              En attente de votre validation ({formattedTime})
            </Text>
          </View>

          {secondsLeft === 0 && (
            <View style={styles.timeoutNotice}>
              <AlertCircle size={14} color={Colors.destructive} />
              <Text style={styles.timeoutText}>
                Délai expiré. Si vous avez déjà validé, cliquez sur "Vérifier le
                statut".
              </Text>
            </View>
          )}

          <View style={styles.buttonsGroup}>
            <TouchableOpacity
              style={[
                styles.primaryButton,
                isChecking && styles.buttonDisabled,
              ]}
              onPress={onCheckStatus}
              disabled={isChecking}
              activeOpacity={0.8}
            >
              {isChecking ? (
                <ActivityIndicator size='small' color={Colors.white} />
              ) : (
                <>
                  <RefreshCw size={16} color={Colors.white} />
                  <Text style={styles.primaryButtonText}>
                    Vérifier le statut
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Annuler la demande</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius['3xl'],
    padding: Spacing[5],
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing[3],
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: '#e8faf0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: Spacing[1],
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: '#4b5563',
    lineHeight: FontSize.sm * 1.5,
    marginBottom: Spacing[4],
  },
  bold: {
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  instructionBox: {
    backgroundColor: '#f9fafb',
    borderRadius: Radius.xl,
    padding: Spacing[3],
    marginBottom: Spacing[4],
    borderWidth: 1,
    borderColor: '#f3f4f6',
    gap: 4,
  },
  stepTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
    marginBottom: 2,
  },
  stepText: {
    fontSize: FontSize.xs,
    color: '#4b5563',
    lineHeight: FontSize.xs * 1.5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Spacing[2],
    marginBottom: Spacing[3],
  },
  waitingText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  timeoutNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fef2f2',
    padding: Spacing[2],
    borderRadius: Radius.md,
    marginBottom: Spacing[3],
  },
  timeoutText: {
    flex: 1,
    fontSize: FontSize.xs,
    color: Colors.destructive,
  },
  buttonsGroup: {
    gap: Spacing[2],
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: Radius.xl,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  cancelButton: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#9ca3af',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
})
