'use client';

import { TripCard } from '../trip/components/TripCard/TripCard';
import { FC } from 'react';
import type { TripResponse } from '../trip/types/types';

type TFeaturedDestinationsProps = {
  trips: TripResponse[];
};

export const FeaturedDestinations: FC<TFeaturedDestinationsProps> = ({ trips }) => (
  <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {trips?.map((trip: TripResponse) => (
      <TripCard key={trip.id} trip={trip} />
    ))}
  </div>
);
