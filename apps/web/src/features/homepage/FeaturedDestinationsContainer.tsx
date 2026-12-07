import React from 'react';
import { FeaturedDestinations } from './FeaturedDestinations';
import { Container } from '@/components/Container/Container';
import { getFeaturedTrips } from './server/queries/getFeaturedTrips';

export const FeaturedDestinationsContainer = async () => {
  const trips = await getFeaturedTrips();

  return (
    <Container className="mb-24">
      <div className="w-full mb-14">
        <h3 className="text-4xl font-bold text-black mb-4 text-center font-primary">Explore Curated Destinations</h3>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto text-center leading-relaxed">
          Discover amazing destinations handpicked just for you. From hidden gems to popular spots, find your next
          adventure.
        </p>
      </div>

      <FeaturedDestinations trips={trips} />
    </Container>
  );
};
