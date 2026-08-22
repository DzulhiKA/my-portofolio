'use client';

import React, { type ReactNode } from 'react';
import { LanguageProvider } from '@/context/LanguageContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { PortfolioDataProvider, usePortfolioData } from '@/context/PortfolioDataContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import type { Profile } from '@/types';

function LayoutShell({ children }: { children: ReactNode }) {
  const { profile } = usePortfolioData();

  return (
    <>
      <div className="dot-pattern" />
      <div className="fade-top" />
      <Header />
      <main className="main-content">{children}</main>
      <Footer
        profile={{
          name: profile?.name || 'Developer',
          github_url: profile?.github_url || '',
          linkedin_url: profile?.linkedin_url || '',
          email: profile?.email || '',
        }}
      />
      <div className="fade-bottom" />
    </>
  );
}

export default function AppProviders({
  children,
  profile,
}: {
  children: ReactNode;
  profile: Profile;
}) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PortfolioDataProvider initialProfile={profile}>
          <LayoutShell>{children}</LayoutShell>
        </PortfolioDataProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
