import { TouchableOpacity, View, Text, StyleSheet } from 'react-native'
import Svg, { Rect, Circle, Path, Text as SvgText } from 'react-native-svg'
import { useTranslation } from 'react-i18next'
import type { PaymentProvider } from '../types/payment.types'
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../../../theme'
import { JSX } from 'react/jsx-runtime'

function StripeIcon() {
  return (
    <Svg width={38} height={26} viewBox='0 0 38 26'>
      <Rect width={38} height={26} rx={6} fill='#635BFF' />
      <Path
        d='M19 8c-1.8 0-3.2 1.2-3.2 2.8 0 2.8 3.8 2.4 3.8 4 0 .6-.5 1-1.3 1-.8 0-1.8-.4-2.5-.9v2.2c.7.4 1.6.6 2.5.6 2 0 3.3-1.1 3.3-2.8 0-2.9-3.8-2.5-3.8-4 0-.6.5-.9 1.2-.9.8 0 1.6.3 2.3.8V8.4C20.6 8.1 19.8 8 19 8z'
        fill='white'
      />
    </Svg>
  )
}

function OrangeMoneyIcon() {
  return (
    <Svg width={38} height={38} viewBox='0 0 38 38'>
      <Circle cx={19} cy={19} r={18} fill='#FF6600' />
      <SvgText
        x={19}
        y={24}
        textAnchor='middle'
        fill='white'
        fontSize={14}
        fontWeight='bold'
      >
        OM
      </SvgText>
    </Svg>
  )
}

function MtnMomoIcon() {
  return (
    <Svg width={38} height={38} viewBox='0 0 38 38'>
      <Circle cx={19} cy={19} r={18} fill='#FFCC00' />
      <SvgText
        x={19}
        y={24}
        textAnchor='middle'
        fill='#1A1A1A'
        fontSize={11}
        fontWeight='bold'
      >
        MoMo
      </SvgText>
    </Svg>
  )
}

function InteracIcon() {
  return (
    <Svg width={38} height={26} viewBox='0 0 38 26'>
      <Rect width={38} height={26} rx={6} fill='#FFD100' />
      <SvgText
        x={19}
        y={17}
        textAnchor='middle'
        fill='#1A1A1A'
        fontSize={10}
        fontWeight='bold'
      >
        Interac
      </SvgText>
    </Svg>
  )
}

interface PaymentMethodConfig {
  provider: PaymentProvider
  label: string
  sublabel: string
  badge?: string
  Icon: () => JSX.Element
}

const PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    provider: 'MTN',
    label: 'MTN Mobile Money',
    sublabel: 'Cameroun, Côte d’Ivoire, Ghana...',
    badge: 'Afrique',
    Icon: MtnMomoIcon,
  },
  {
    provider: 'ORANGE',
    label: 'Orange Money',
    sublabel: 'Cameroun, CI, Sénégal, Mali...',
    badge: 'Afrique',
    Icon: OrangeMoneyIcon,
  },
  {
    provider: 'STRIPE',
    label: 'Carte Bancaire',
    sublabel: 'Visa, Mastercard, Amex',
    badge: 'International',
    Icon: StripeIcon,
  },
  {
    provider: 'INTERAC',
    label: 'Interac e-Transfer',
    sublabel: 'Banques canadiennes',
    Icon: InteracIcon,
  },
]

interface PaymentMethodSelectorProps {
  selected: PaymentProvider
  onSelect: (provider: PaymentProvider) => void
}

export function PaymentMethodSelector({
  selected,
  onSelect,
}: PaymentMethodSelectorProps) {
  const { t } = useTranslation()

  const methods: PaymentMethodConfig[] = [
    {
      provider: 'MTN',
      label: t('payment.method_momo_label', 'MTN Mobile Money'),
      sublabel: t('payment.method_momo_sublabel', 'Cameroun, Côte d’Ivoire, Ghana...'),
      Icon: MtnMomoIcon,
    },
    {
      provider: 'ORANGE',
      label: t('payment.method_orange_label', 'Orange Money'),
      sublabel: t('payment.method_orange_sublabel', 'Cameroun, CI, Sénégal, Mali...'),
      Icon: OrangeMoneyIcon,
    },
    {
      provider: 'STRIPE',
      label: t('payment.method_stripe_label', 'Carte Bancaire'),
      sublabel: t('payment.method_stripe_sublabel', 'Visa, Mastercard, Amex'),
      Icon: StripeIcon,
    },
    {
      provider: 'INTERAC',
      label: 'Interac e-Transfer',
      sublabel: 'RBC, Desjardins, TD, BMO',
      Icon: InteracIcon,
    },
  ]

  // Normalize provider alias
  const normalizedSelected =
    selected === 'MTN_MOMO' ? 'MTN' : selected === 'ORANGE_MONEY' ? 'ORANGE' : selected

  return (
    <View style={styles.list}>
      {methods.map((method) => {
        const isActive = method.provider === normalizedSelected
        return (
          <TouchableOpacity
            key={method.provider}
            onPress={() => onSelect(method.provider)}
            activeOpacity={0.85}
            style={[
              styles.row,
              isActive ? styles.rowActive : styles.rowInactive,
            ]}
          >
            <View style={styles.iconWrapper}>
              <method.Icon />
            </View>

            <View style={styles.labelBlock}>
              <View style={styles.titleRow}>
                <Text style={styles.label}>{method.label}</Text>
                {method.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{method.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.sublabel}>{method.sublabel}</Text>
            </View>

            <View style={[styles.radio, isActive && styles.radioActive]}>
              {isActive && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
    marginBottom: Spacing[4],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    padding: 14,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  rowInactive: {
    backgroundColor: Colors.white,
    borderColor: '#e5e7eb',
  },
  rowActive: {
    backgroundColor: '#e8faf0',
    borderColor: Colors.primary,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelBlock: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
  },
  badge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Radius.sm,
  },
  badgeText: {
    fontSize: FontSize.xs,
    color: '#6b7280',
    fontWeight: FontWeight.medium,
  },
  sublabel: {
    fontSize: FontSize.xs,
    color: '#6b7280',
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
})
