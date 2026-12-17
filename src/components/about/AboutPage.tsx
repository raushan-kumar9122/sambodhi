import React from 'react';
import { AboutHeroSection } from './AboutHeroSection';
import { AboutStorySections } from './AboutStorySections';
import { AboutSambodhiSection } from './AboutSambodhiSection';
import { AboutExperienceAndPlace } from './AboutExperienceAndPlace';

interface AboutPageProps {
  onNavigate: (href: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <main>
      <AboutHeroSection onNavigate={onNavigate} />
      <AboutStorySections onNavigate={onNavigate} />
      <AboutSambodhiSection onNavigate={onNavigate} />
      <AboutExperienceAndPlace onNavigate={onNavigate} />
    </main>
  );
};
