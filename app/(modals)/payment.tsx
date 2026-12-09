import { useRouter, useLocalSearchParams } from 'expo-router'
import { PaymentScreen } from '../../features/payments/screens/PaymentScreen'

export default function PaymentPage() {
  const router = useRouter()
  const params = useLocalSearchParams<{
    bookingId: string
    travelerId?: string
    from?: string
    to?: string
    travelerName?: string
    departureDate?: string
    pricePerKg: string
    weight: string
  }>()

  return (
    <PaymentScreen
      bookingId={params.bookingId}
      from={params.from ?? 'Montréal'}
      to={params.to ?? 'Douala'}
      travelerName={params.travelerName ?? 'Voyageur'}
      departureDate={params.departureDate ?? ''}
      weightKg={Number(params.weight) || 1}
      pricePerKg={Number(params.pricePerKg) || 10}
      onBack={() => router.back()}
      onSuccess={() => {
        router.replace({
          pathname: '/(modals)/tracking/[bookingId]',
          params: { bookingId: params.bookingId },
        })
      }}
    />
  )
}
