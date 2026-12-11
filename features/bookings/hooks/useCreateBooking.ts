import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createParcel, signParcelDeclaration, createBooking } from '../api/bookings.api';
import { BookingDTO, CreateParcelRequest } from '../types/booking.type';
import { getApiErrorMessage } from '../../../shared/utils/api.error.utils';


interface CreateBookingInput {
  parcel: CreateParcelRequest;
  tripId: string;
  requestedKg: number;
  messageToTraveler?: string;
}

interface UseCreateBookingResult {
  loading: boolean;
  error: string;
  step: 'idle' | 'creating_parcel' | 'signing' | 'booking' | 'done';
  submit: (input: CreateBookingInput) => Promise<BookingDTO | null>;
}

export function useCreateBooking(): UseCreateBookingResult {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [step,    setStep]    = useState<UseCreateBookingResult['step']>('idle');
  const inFlightRef = useRef(false);

  const submit = async (input: CreateBookingInput): Promise<BookingDTO | null> => {
    if (inFlightRef.current) return null;
    inFlightRef.current = true;
    setError('');
    setLoading(true);

    try {
      setStep('creating_parcel');
      const parcel = await createParcel(input.parcel);

      setStep('signing');
      await signParcelDeclaration(parcel.id);

      setStep('booking');
      const booking = await createBooking({
        tripId: input.tripId,
        parcelId: parcel.id,
        requestedKg: input.requestedKg,
        messageToTraveler: input.messageToTraveler,
      });

      setStep('done');
      return booking;
    } catch (err) {
      setError(getApiErrorMessage(err, t));
      setStep('idle');
      return null;
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  return { loading, error, step, submit };
}
