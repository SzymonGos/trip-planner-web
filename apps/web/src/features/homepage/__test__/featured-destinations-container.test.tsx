import { render, screen } from '@testing-library/react';
import { FeaturedDestinationsContainer } from '../FeaturedDestinationsContainer';
import { getFeaturedTrips } from '../server/queries/getFeaturedTrips';
import type { TripResponse } from '@/features/trip/types/types';

jest.mock('../server/queries/getFeaturedTrips');
jest.mock('@/features/trip/components/TripCard/TripCard', () => ({
  TripCard: ({ trip }: { trip: TripResponse }) => <article aria-label={trip.title}>{trip.destination}</article>,
}));

const mockGetFeaturedTrips = jest.mocked(getFeaturedTrips);

const trips: TripResponse[] = [
  {
    id: 1,
    title: 'Weekend in Krakow',
    origin: 'Warsaw',
    destination: 'Krakow',
    status: 'PLANNING',
    distanceMeters: 290000,
    createdAt: '2026-01-01T12:00:00Z',
    creator: { id: 1, username: 'traveler', profileImagePublicId: null },
    tripImages: [],
  },
  {
    id: 2,
    title: 'Explore Gdansk',
    origin: 'Warsaw',
    destination: 'Gdansk',
    status: 'COMPLETED',
    distanceMeters: 340000,
    createdAt: '2026-01-02T12:00:00Z',
    creator: { id: 2, username: 'explorer', profileImagePublicId: null },
    tripImages: [],
  },
];

describe('FeaturedDestinationsContainer', () => {
  beforeEach(() => {
    mockGetFeaturedTrips.mockReset();
  });

  test('renders the section heading, description and all fetched trips in order', async () => {
    mockGetFeaturedTrips.mockResolvedValue(trips);

    render(await FeaturedDestinationsContainer());

    expect(mockGetFeaturedTrips).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { level: 3, name: 'Explore Curated Destinations' })).toBeVisible();
    expect(screen.getByText(/Discover amazing destinations handpicked just for you/)).toBeVisible();
    expect(screen.getAllByRole('article').map((card) => card.getAttribute('aria-label'))).toEqual([
      'Weekend in Krakow',
      'Explore Gdansk',
    ]);
    expect(screen.getByRole('article', { name: trips[0].title })).toHaveTextContent(trips[0].destination);
    expect(screen.getByRole('article', { name: trips[1].title })).toHaveTextContent(trips[1].destination);
  });

  test.each([
    ['an empty list', []],
    ['no response body', undefined],
    ['a null response', null],
  ])('renders the section without cards when the API returns %s', async (_label, response) => {
    mockGetFeaturedTrips.mockResolvedValue(response);

    render(await FeaturedDestinationsContainer());

    expect(screen.getByRole('heading', { name: 'Explore Curated Destinations' })).toBeVisible();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  test('propagates a fetching error to the route error boundary', async () => {
    const error = new Error('Featured trips are unavailable');
    mockGetFeaturedTrips.mockRejectedValue(error);

    await expect(FeaturedDestinationsContainer()).rejects.toBe(error);
    expect(mockGetFeaturedTrips).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});
