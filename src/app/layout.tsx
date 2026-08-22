import type { Metadata } from 'next';
import './globals.css';
import AppProviders from '@/components/providers/AppProviders';
import { getProfile } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Portfolio | Full Stack Developer',
  description: 'Portfolio website showcasing modern web engineering, clean code, and UI/UX design.',
  keywords: ['Portfolio', 'Full Stack Developer', 'React', 'Next.js', 'TypeScript', 'Web Developer'],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getProfile();

  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <body>
        <AppProviders profile={profile}>{children}</AppProviders>
      </body>
    </html>
  );
}
