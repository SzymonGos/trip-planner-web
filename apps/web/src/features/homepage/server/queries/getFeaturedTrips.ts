import { TRIP_ENDPOINTS } from '@/features/trip/constants/tripEndpoints';
import type { TripResponse } from '@/features/trip/types/types';
import { apiClient } from '@/lib/api/apiClient';

export const getFeaturedTrips = () =>
  apiClient<TripResponse[]>(`${TRIP_ENDPOINTS.base}/featured`, {
    next: {
      revalidate: 3600,
    },
  });
