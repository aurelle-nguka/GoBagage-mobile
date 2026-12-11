import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native'
import { useTranslation } from 'react-i18next'
import { BookingStatus } from '../types/booking.type'
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../../../theme'

interface ConfirmDeliveryButtonProps {
  status: BookingStatus
  loading?: boolean
  onConfirm: () => void
}

export function ConfirmDeliveryButton({
  status,
  loading = false,
  onConfirm,
}: ConfirmDeliveryButtonProps) {
  const { t } = useTranslation()
  const isEnabled = status === 'DELIVERED' && !loading

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isEnabled ? styles.buttonEnabled : styles.buttonDisabled,
      ]}
      onPress={onConfirm}
      disabled={!isEnabled}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator size='small' color={Colors.primary} />
      ) : (
        <Text
          style={[
            styles.label,
            isEnabled ? styles.labelEnabled : styles.labelDisabled,
          ]}
        >
          {status === 'DELIVERED'
            ? t('tracking.confirm_delivery', {
                defaultValue: 'Confirmer la Réception',
              })
            : t('tracking.confirm_delivery_pending', {
                defaultValue: 'Confirmer la Réception (disponible à l’arrivée)',
              })}
        </Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing[4],
    borderRadius: Radius.xl,
    alignItems: 'center',
    marginBottom: Spacing[6],
  },
  buttonDisabled: {
    backgroundColor: '#f3f4f6',
  },
  buttonEnabled: {
    backgroundColor: Colors.primary,
  },
  label: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  labelDisabled: {
    color: '#9ca3af',
  },
  labelEnabled: {
    color: Colors.white,
  },
})
