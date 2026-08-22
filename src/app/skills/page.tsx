'use client';

import React from 'react';
import { usePortfolioData } from '@/context/PortfolioDataContext';
import SkillsSection from '@/components/sections/SkillsSection';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function SkillsPage() {
  const { skills, loading } = usePortfolioData();

  if (loading) {
    return <LoadingScreen message="Memuat Daftar Keahlian..." />;
  }

  return (
    <div style={{ paddingTop: '80px' }}>
      <SkillsSection skills={skills} />
    </div>
  );
}
