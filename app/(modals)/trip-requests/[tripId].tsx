import { useEffect, useState } from 'react'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { TripRequestsScreen } from '../../../features/trips/screens/TripRequestsScreen'
import apiClient from '../../../shared/services/api.client'

export default function TripRequestsPage() {
  const router = useRouter()
  const params = useLocalSearchParams<{
    tripId: string
    from?: string
    to?: string
    departureDate?: string
    availableKg?: string
  }>()

  const [tripInfo, setTripInfo] = useState({
    from: params.from ?? '',
    to: params.to ?? '',
    departureDate: params.departureDate ?? '',
    availableKg: params.availableKg ? Number(params.availableKg) : 0,
  })

  useEffect(() => {
    if (!params.tripId) return
    let active = true

    apiClient
      .get(`/trips/${params.tripId}`)
      .then((res) => {
        if (!active || !res.data) return
        const trip = res.data
        setTripInfo({
          from: trip.corridor?.departureCity ?? params.from ?? '',
          to: trip.corridor?.arrivalCity ?? params.to ?? '',
          departureDate: trip.departureDate ?? params.departureDate ?? '',
          availableKg: trip.availableKg ?? 0,
        })
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [params.tripId, params.from, params.to, params.departureDate])

  return (
    <TripRequestsScreen
      tripId={params.tripId}
      from={tripInfo.from}
      to={tripInfo.to}
      departureDate={tripInfo.departureDate}
      availableKg={tripInfo.availableKg}
      onBack={() => router.back()}
      onOpenBooking={(bookingId) =>
        router.push(`/(modals)/traveler-booking/${bookingId}`)
      }
    />
  )
}
