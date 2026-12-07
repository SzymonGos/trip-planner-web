import { act, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import Home from '@/app/page';
import { FeaturedDestinationsContainer } from '../FeaturedDestinationsContainer';
import { getFeaturedTrips } from '../server/queries/getFeaturedTrips';
import type { TripResponse } from '@/features/trip/types/types';

jest.mock('../server/queries/getFeaturedTrips');
jest.mock('../FeaturedDestinationsContainer', () => ({ FeaturedDestinationsContainer: jest.fn() }));
jest.mock('../HeroSectionContainer', () => ({ HeroSectionContainer: () => <h1>Plan your next trip</h1> }));
jest.mock('../ProductBenefits', () => ({ ProductBenefits: () => <div>Product benefits</div> }));
jest.mock('../HowItWorks', () => ({ HowItWorks: () => null }));
jest.mock('@/components/Footer/Footer', () => ({ Footer: () => <footer>Footer</footer> }));
jest.mock('@/features/trip/components/TripCard/TripCard', () => ({
  TripCard: ({ trip }: { trip: TripResponse }) => <article aria-label={trip.title} />,
}));
jest.mock('@/features/trip/components/TripCard/TripCardLoader', () => ({
  TripCardLoader: () => <div role="status" aria-label="Loading trip" />,
}));

const mockGetFeaturedTrips = jest.mocked(getFeaturedTrips);
const mockContainer = jest.mocked(FeaturedDestinationsContainer);
const { FeaturedDestinationsContainer: serverContainer } = jest.requireActual<
  typeof import('../FeaturedDestinationsContainer')
>('../FeaturedDestinationsContainer');

// React 18's DOM renderer cannot render async server components directly.
// This adapter suspends on the real container's result; Home's Suspense and
// MultipleTripCardsLoader are left intact.
const suspendOnContainer = () => {
  let content: ReactElement;
  let settled = false;
  const pending = serverContainer().then((result) => {
    content = result;
    settled = true;
  });

  mockContainer.mockImplementation(() => {
    if (!settled) throw pending;
    return content as unknown as ReturnType<typeof FeaturedDestinationsContainer>;
  });

  return pending;
};

describe('Homepage featured destinations Suspense', () => {
  beforeEach(() => {
    mockGetFeaturedTrips.mockReset();
    mockContainer.mockReset();
  });

  test('keeps five loading cards visible while fetching is pending and renders the rest of the homepage', async () => {
    mockGetFeaturedTrips.mockReturnValue(new Promise<TripResponse[]>(() => {}));
    suspendOnContainer();

    render(<Home />);

    expect(screen.getAllByRole('status', { name: 'Loading trip' })).toHaveLength(5);
    expect(screen.queryByRole('heading', { name: 'Explore Curated Destinations' })).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Plan your next trip' })).toBeVisible();
    expect(screen.getByText('Product benefits')).toBeVisible();
    expect(screen.getByRole('contentinfo')).toBeVisible();

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getAllByRole('status', { name: 'Loading trip' })).toHaveLength(5);
    expect(mockGetFeaturedTrips).toHaveBeenCalledTimes(1);
  });

  test.each([true, false])('removes the fallback after fetching completes (has trips: %s)', async (hasTrips) => {
    const trips: TripResponse[] = hasTrips
      ? [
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
        ]
      : [];
    let resolveTrips: (value: TripResponse[]) => void;
    mockGetFeaturedTrips.mockReturnValue(
      new Promise<TripResponse[]>((resolve) => {
        resolveTrips = resolve;
      }),
    );
    const pending = suspendOnContainer();

    render(<Home />);

    expect(screen.getAllByRole('status', { name: 'Loading trip' })).toHaveLength(5);

    await act(async () => {
      resolveTrips(trips);
      await pending;
    });

    expect(screen.queryByRole('status', { name: 'Loading trip' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Explore Curated Destinations' })).toBeVisible();
    expect(screen.queryAllByRole('article')).toHaveLength(trips.length);
    if (hasTrips) expect(screen.getByRole('article', { name: trips[0].title })).toBeVisible();
    expect(mockGetFeaturedTrips).toHaveBeenCalledTimes(1);
  });
});
