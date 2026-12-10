import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native'
import { ChevronDown, Check, Phone, X } from 'lucide-react-native'
import { Colors, FontSize, FontWeight, Radius, Spacing } from '../../../theme'
import type { PaymentProvider } from '../types/payment.types'

export interface CountryOption {
  code: string
  name: string
  dialCode: string
  flag: string
  minLength: number
  maxLength: number
}

export const SUPPORTED_COUNTRIES: CountryOption[] = [
  {
    code: 'CM',
    name: 'Cameroun',
    dialCode: '+237',
    flag: '🇨🇲',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'CI',
    name: "Côte d'Ivoire",
    dialCode: '+225',
    flag: '🇨🇮',
    minLength: 10,
    maxLength: 10,
  },
  {
    code: 'SN',
    name: 'Sénégal',
    dialCode: '+221',
    flag: '🇸🇳',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'BJ',
    name: 'Bénin',
    dialCode: '+229',
    flag: '🇧🇯',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'GA',
    name: 'Gabon',
    dialCode: '+241',
    flag: '🇬🇦',
    minLength: 7,
    maxLength: 8,
  },
  {
    code: 'CD',
    name: 'RD Congo',
    dialCode: '+243',
    flag: '🇨🇩',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'GH',
    name: 'Ghana',
    dialCode: '+233',
    flag: '🇬🇭',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'CG',
    name: 'Congo-Brazzaville',
    dialCode: '+242',
    flag: '🇨🇬',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'TG',
    name: 'Togo',
    dialCode: '+228',
    flag: '🇹🇬',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'ML',
    name: 'Mali',
    dialCode: '+223',
    flag: '🇲🇱',
    minLength: 8,
    maxLength: 8,
  },
  {
    code: 'GN',
    name: 'Guinée',
    dialCode: '+224',
    flag: '🇬🇳',
    minLength: 9,
    maxLength: 9,
  },
  {
    code: 'BF',
    name: 'Burkina Faso',
    dialCode: '+226',
    flag: '🇧🇫',
    minLength: 8,
    maxLength: 8,
  },
]

interface MobileMoneyPhoneInputProps {
  provider: PaymentProvider
  value: string
  onChange: (fullE164: string, isValid: boolean) => void
  error?: string
}

export function MobileMoneyPhoneInput({
  provider,
  value,
  onChange,
  error,
}: MobileMoneyPhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(
    SUPPORTED_COUNTRIES[0],
  )
  const [rawPhone, setRawPhone] = useState(
    value ? value.replace(/^\+\d+/, '') : '',
  )
  const [isPickerVisible, setIsPickerVisible] = useState(false)

  const providerName =
    provider === 'MTN' || provider === 'MTN_MOMO'
      ? 'MTN Mobile Money'
      : 'Orange Money'

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '')
    setRawPhone(cleaned)

    const fullE164 = `${selectedCountry.dialCode}${cleaned}`
    const isValid =
      cleaned.length >= selectedCountry.minLength &&
      cleaned.length <= selectedCountry.maxLength

    onChange(fullE164, isValid)
  }

  const handleSelectCountry = (country: CountryOption) => {
    setSelectedCountry(country)
    setIsPickerVisible(false)

    const fullE164 = `${country.dialCode}${rawPhone}`
    const isValid =
      rawPhone.length >= country.minLength &&
      rawPhone.length <= country.maxLength

    onChange(fullE164, isValid)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Numéro de téléphone ({providerName})</Text>

      <View
        style={[
          styles.inputRow,
          error ? styles.inputRowError : styles.inputRowNormal,
        ]}
      >
        <TouchableOpacity
          style={styles.countryButton}
          onPress={() => setIsPickerVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
          <Text style={styles.countryDialCode}>{selectedCountry.dialCode}</Text>
          <ChevronDown size={14} color={Colors.mutedForeground} />
        </TouchableOpacity>

        <View style={styles.dividerVertical} />

        <TextInput
          style={styles.phoneInput}
          placeholder={`ex: 6 99 00 00 00`}
          placeholderTextColor='#9ca3af'
          keyboardType='phone-pad'
          value={rawPhone}
          onChangeText={handlePhoneChange}
          maxLength={12}
        />
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <Text style={styles.helperText}>
          Un prompt USSD sécurisé sera envoyé sur ce numéro pour autoriser le
          débit.
        </Text>
      )}

      <Modal
        visible={isPickerVisible}
        transparent
        animationType='slide'
        onRequestClose={() => setIsPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sélectionnez votre pays</Text>
              <TouchableOpacity
                onPress={() => setIsPickerVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={20} color={Colors.foreground} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={SUPPORTED_COUNTRIES}
              keyExtractor={(item) => item.code}
              ItemSeparatorComponent={() => (
                <View style={styles.modalSeparator} />
              )}
              renderItem={({ item }) => {
                const isSelected = item.code === selectedCountry.code
                return (
                  <TouchableOpacity
                    style={[
                      styles.countryItem,
                      isSelected && styles.countryItemSelected,
                    ]}
                    onPress={() => handleSelectCountry(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.modalFlag}>{item.flag}</Text>
                    <View style={styles.modalCountryInfo}>
                      <Text style={styles.modalCountryName}>{item.name}</Text>
                      <Text style={styles.modalDialCode}>{item.dialCode}</Text>
                    </View>
                    {isSelected && <Check size={18} color={Colors.primary} />}
                  </TouchableOpacity>
                )
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing[4],
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
    marginBottom: Spacing[2],
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    height: 52,
    paddingHorizontal: Spacing[3],
  },
  inputRowNormal: {
    borderColor: '#e5e7eb',
  },
  inputRowError: {
    borderColor: Colors.destructive,
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingRight: 6,
  },
  countryFlag: {
    fontSize: 20,
  },
  countryDialCode: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.foreground,
  },
  dividerVertical: {
    width: 1,
    height: 24,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  phoneInput: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.foreground,
    paddingVertical: 0,
  },
  helperText: {
    fontSize: FontSize.xs,
    color: '#6b7280',
    marginTop: Spacing[1],
  },
  errorText: {
    fontSize: FontSize.xs,
    color: Colors.destructive,
    marginTop: Spacing[1],
    fontWeight: FontWeight.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    maxHeight: '70%',
    paddingBottom: Spacing[6],
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.foreground,
  },
  modalSeparator: {
    height: 1,
    backgroundColor: '#f3f4f6',
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
  },
  countryItemSelected: {
    backgroundColor: '#f0fdf4',
  },
  modalFlag: {
    fontSize: 24,
    marginRight: Spacing[3],
  },
  modalCountryInfo: {
    flex: 1,
  },
  modalCountryName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
    color: Colors.foreground,
  },
  modalDialCode: {
    fontSize: FontSize.sm,
    color: '#6b7280',
    marginTop: 1,
  },
})
