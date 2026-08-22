'use client';

import React from 'react';
import { usePortfolioData } from '@/context/PortfolioDataContext';
import HeroSection from '@/components/sections/HeroSection';
import AboutSection from '@/components/sections/AboutSection';
import ProjectsSection from '@/components/sections/ProjectsSection';
import SkillsSection from '@/components/sections/SkillsSection';
import ExperienceSection from '@/components/sections/ExperienceSection';
import LoadingScreen from '@/components/ui/LoadingScreen';

export default function HomePage() {
  const { profile, projects, skills, experience, loading } = usePortfolioData();

  if (loading) {
    return <LoadingScreen message="Memuat Konten Portofolio..." />;
  }

  const featuredProjects = projects.filter((p) => p.is_featured);

  return (
    <div>
      <HeroSection
        profile={profile}
        featuredProjects={featuredProjects.length > 0 ? featuredProjects : projects}
      />
      <AboutSection profile={profile} />
      <ProjectsSection projects={projects} />
      <SkillsSection skills={skills} />
      <ExperienceSection experiences={experience} />
    </div>
  );
}
