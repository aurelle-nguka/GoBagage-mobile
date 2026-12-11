import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { FontSize, FontWeight, Radius, Spacing } from '../../../theme'

interface StatCardProps {
  icon?: React.ReactNode
  value: string
  label: string
  suffix?: string
  backgroundColor: string
  onPress?: () => void
}

export function StatCard({
  icon,
  value,
  label,
  suffix,
  backgroundColor,
  onPress,
}: StatCardProps) {
  const content = (
    <>
      {icon ? <View style={styles.iconWrapper}>{icon}</View> : null}
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
        {suffix ? <Text style={styles.suffix}> {suffix}</Text> : null}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </>
  )

  if (onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {content}
      </TouchableOpacity>
    )
  }

  return <View style={[styles.card, { backgroundColor }]}>{content}</View>
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Radius['2xl'],
    paddingVertical: Spacing[3],
    alignItems: 'center',
  },
  iconWrapper: {
    marginBottom: 2,
  },
  value: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#2C3E50',
    marginTop: 2,
  },
  suffix: {
    fontSize: 10,
    fontWeight: FontWeight.normal,
  },
  label: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
  },
})
