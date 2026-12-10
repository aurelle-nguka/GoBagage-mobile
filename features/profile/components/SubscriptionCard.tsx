import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { Crown } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../../theme'
import { SubscriptionType } from '../../../types/user.types'

interface SubscriptionCardProps {
  plan?: SubscriptionType | string
  onPress?: () => void
}

export function SubscriptionCard({ plan = 'FREE', onPress }: SubscriptionCardProps) {
  const { t } = useTranslation()
  const normalizedPlan = (plan || 'FREE').toUpperCase()
  const isPremium = normalizedPlan === 'PREMIUM' || normalizedPlan === 'ANNUAL'

  const content = (
    <View style={styles.card}>
      <Crown size={22} color='#FFD600' />
      <View style={styles.textBlock}>
        <Text style={styles.title}>
          {isPremium
            ? t('profile.subscription.premium_title', { defaultValue: 'Premium Member' })
            : t('profile.subscription.free_title', { defaultValue: 'Free Plan' })}
        </Text>
        <Text style={styles.subtitle}>
          {isPremium
            ? t('profile.subscription.premium_subtitle', {
                defaultValue: 'Priority listings · 0% extra fee · Priority support',
              })
            : t('profile.subscription.free_subtitle', {
                defaultValue: 'Upgrade to unlock unlimited transactions',
              })}
        </Text>
      </View>
      <View
        style={[
          styles.badge,
          { backgroundColor: isPremium ? '#FFD600' : Colors.primary },
        ]}
      >
        <Text style={[styles.badgeText, isPremium && styles.badgeTextDark]}>
          {isPremium
            ? t('profile.subscription.active', { defaultValue: 'ACTIVE' })
            : t('profile.subscription.upgrade', { defaultValue: 'UPGRADE' })}
        </Text>
      </View>
    </View>
  )

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        {content}
      </TouchableOpacity>
    )
  }

  return content
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    backgroundColor: '#2C3E50',
    borderRadius: Radius['2xl'],
    padding: Spacing[4],
    marginBottom: Spacing[4],
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.white,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  badge: {
    paddingHorizontal: Spacing[3],
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  badgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: FontWeight.bold,
  },
  badgeTextDark: {
    color: '#2C3E50',
  },
})
