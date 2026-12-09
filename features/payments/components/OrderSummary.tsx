import { View, Text, StyleSheet } from 'react-native'
import { ShieldCheck, Info } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../../../theme'
import { formatCAD, formatCurrency } from '../../../shared/utils/currency.utils'

interface OrderSummaryProps {
  weightKg: number
  pricePerKg: number
  subtotal: number
  commission: number
  total: number
  currency?: string
  showXafEstimation?: boolean
}

// Taux indicatif de conversion CAD -> XAF (FCFA)
const APPROX_CAD_TO_XAF = 450

export function OrderSummary({
  weightKg,
  pricePerKg,
  subtotal,
  commission,
  total,
  currency = 'CAD',
  showXafEstimation = true,
}: OrderSummaryProps) {
  const { t } = useTranslation()
  const approxXaf = Math.round(total * APPROX_CAD_TO_XAF)

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {t('payment.trip_summary', 'Détail du paiement')}
        </Text>
        <View style={styles.badge}>
          <ShieldCheck size={14} color={Colors.primary} />
          <Text style={styles.badgeText}>
            {t('payment.escrow_title', 'Séquestre sécurisé')}
          </Text>
        </View>
      </View>

      <View style={styles.rowsContainer}>
        <View style={styles.row}>
          <Text style={styles.label}>
            {weightKg} kg × {formatCAD(pricePerKg)}/kg
          </Text>
          <Text style={styles.value}>{formatCAD(subtotal)}</Text>
        </View>

        <View style={styles.row}>
          <View style={styles.labelWithIcon}>
            <Text style={styles.labelMuted}>
              {t('payment.service_fee', 'Frais de protection & service')}
            </Text>
          </View>
          <Text style={styles.valueMuted}>{formatCAD(commission)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>
              {t('payment.total', 'Total à payer')}
            </Text>
            {showXafEstimation && (
              <Text style={styles.xafEstimate}>
                ≈ {approxXaf.toLocaleString()} FCFA
              </Text>
            )}
          </View>
          <Text style={styles.totalAmount}>{formatCAD(total)}</Text>
        </View>
      </View>

      <View style={styles.footerNote}>
        <Info size={13} color='#6b7280' style={styles.noteIcon} />
        <Text style={styles.noteText}>
          {t('payment.escrow_description_prefix', 'Vos fonds sont conservés sous séquestre ')}
          {t('payment.escrow_description_bold', '')}
          {t('payment.escrow_description_suffix', '')}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing[4],
    marginBottom: Spacing[4],
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[3],
    paddingBottom: Spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#e8faf0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  rowsContainer: {
    gap: Spacing[2],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.foreground,
  },
  value: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.foreground,
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  labelMuted: {
    fontSize: FontSize.sm,
    color: '#6b7280',
  },
  valueMuted: {
    fontSize: FontSize.sm,
    color: '#6b7280',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    borderStyle: 'dashed',
    marginVertical: Spacing[2],
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing[1],
  },
  totalLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  xafEstimate: {
    fontSize: FontSize.xs,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
    marginTop: 2,
  },
  totalAmount: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#f9fafb',
    padding: Spacing[3],
    borderRadius: Radius.lg,
    marginTop: Spacing[3],
  },
  noteIcon: {
    marginTop: 2,
  },
  noteText: {
    flex: 1,
    fontSize: FontSize.xs,
    color: '#6b7280',
    lineHeight: FontSize.xs * 1.5,
  },
})
