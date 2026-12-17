import React from 'react';
import { ResortOverviewHero } from './ResortOverviewHero';
import { ResortOverviewBody } from './ResortOverviewBody';
import { ResortOverviewGalleryAndLocation } from './ResortOverviewGalleryAndLocation';

interface ResortOverviewPageProps {
  onNavigate: (href: string) => void;
}

export const ResortOverviewPage: React.FC<ResortOverviewPageProps> = ({
  onNavigate,
}) => {
  return (
    <main id="resort-overview" className="scroll-mt-20">
      <ResortOverviewHero onNavigate={onNavigate} />
      <ResortOverviewBody onNavigate={onNavigate} />
      <ResortOverviewGalleryAndLocation onNavigate={onNavigate} />
    </main>
  );
};
