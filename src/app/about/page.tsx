'use client';

import React from 'react';
import { usePortfolioData } from '@/context/PortfolioDataContext';
import AboutSection from '@/components/sections/AboutSection';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function AboutPage() {
  const { profile, loading } = usePortfolioData();

  if (loading) {
    return <LoadingScreen message="Memuat Biodata & Profil..." />;
  }

  return (
    <div style={{ paddingTop: '80px' }}>
      <AboutSection profile={profile} />
    </div>
  );
}
