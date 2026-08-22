'use client';

import React from 'react';
import { usePortfolioData } from '@/context/PortfolioDataContext';
import ProjectsSection from '@/components/sections/ProjectsSection';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function ProjectsPage() {
  const { projects, loading } = usePortfolioData();

  if (loading) {
    return <LoadingScreen message="Memuat Galeri Proyek..." />;
  }

  return (
    <div style={{ paddingTop: '80px' }}>
      <ProjectsSection projects={projects} />
    </div>
  );
}
