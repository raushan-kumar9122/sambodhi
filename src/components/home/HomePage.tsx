import React from 'react';
import { HeroSection } from './HeroSection';
import { BookingSearchBar } from './BookingSearchBar';
import { DiscoverSection } from './DiscoverSection';
import { AccommodationSection } from './AccommodationSection';
import { ExperiencesSection } from './ExperiencesSection';
import { DiningSection } from './DiningSection';
import { CelebrationsSection } from './CelebrationsSection';
import { WhyChooseSection } from './WhyChooseSection';
import { TestimonialsSection } from './TestimonialsSection';
import { GallerySection } from './GallerySection';
import { LocationSection } from './LocationSection';
import { ClosingCtaSection } from './ClosingCtaSection';

interface HomePageProps {
  onNavigate: (href: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <main>
      <HeroSection onNavigate={onNavigate} />
      <BookingSearchBar onNavigate={onNavigate} />
      <DiscoverSection onNavigate={onNavigate} />
      <AccommodationSection onNavigate={onNavigate} />
      <ExperiencesSection onNavigate={onNavigate} />
      <DiningSection onNavigate={onNavigate} />
      <CelebrationsSection onNavigate={onNavigate} />
      <WhyChooseSection />
      <TestimonialsSection onNavigate={onNavigate} />
      <GallerySection onNavigate={onNavigate} />
      <LocationSection />
      <ClosingCtaSection onNavigate={onNavigate} />
    </main>
  );
};
