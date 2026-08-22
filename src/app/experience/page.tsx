'use client';

import React from 'react';
import { usePortfolioData } from '@/context/PortfolioDataContext';
import ExperienceSection from '@/components/sections/ExperienceSection';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function ExperiencePage() {
  const { experience, loading } = usePortfolioData();

  if (loading) {
    return <LoadingScreen message="Memuat Riwayat Pengalaman..." />;
  }

  return (
    <div style={{ paddingTop: '80px' }}>
      <ExperienceSection experiences={experience} />
    </div>
  );
}
