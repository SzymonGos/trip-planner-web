import { Footer } from '@/components/Footer/Footer';
import { FeaturedDestinationsContainer } from '@/features/homepage/FeaturedDestinationsContainer';
import { HeroSectionContainer } from '@/features/homepage/HeroSectionContainer';
import { HowItWorks } from '@/features/homepage/HowItWorks';
import { ProductBenefits } from '@/features/homepage/ProductBenefits';
import { MultipleTripCardsLoader } from '@/features/trip/components/MultipleTripCardsLoader';
import { Suspense } from 'react';

const Home = () => (
  <main>
    <div className="pt-10 bg-gradient-to-b from-zinc-400 to-gray-50 to-80%">
      <HeroSectionContainer />
      <Suspense fallback={<MultipleTripCardsLoader count={5} />}>
        <FeaturedDestinationsContainer />
      </Suspense>
    </div>

    <ProductBenefits />
    <HowItWorks />
    <Footer />
  </main>
);

export default Home;
