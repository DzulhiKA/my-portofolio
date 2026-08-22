'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon, Menu, X, Home, User, Briefcase, Code2, GraduationCap, Languages } from 'lucide-react';
import styles from './Header.module.css';

export default function Header() {
  const { locale, setLocale, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { href: '/', label: t.nav.home, icon: <Home size={16} /> },
    { href: '/about', label: t.nav.about, icon: <User size={16} /> },
    { href: '/projects', label: t.nav.projects, icon: <Briefcase size={16} /> },
    { href: '/skills', label: t.nav.skills, icon: <Code2 size={16} /> },
    { href: '/experience', label: t.nav.experience, icon: <GraduationCap size={16} /> },
  ];

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <nav className={`${styles.nav} glass-header`}>
        <div className={styles.navInner}>
          {/* Desktop nav links */}
          <div className={styles.navLinks}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${pathname === item.href ? styles.active : ''}`}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Separator */}
          <div className={styles.separator} />

          {/* Controls */}
          <div className={styles.controls}>
            <button
              onClick={() => setLocale(locale === 'id' ? 'en' : 'id')}
              className={styles.controlBtn}
              aria-label="Toggle language"
              title={t.lang.switchTo}
            >
              <Languages size={16} />
              <span className={styles.langLabel}>{locale === 'id' ? 'ID' : 'EN'}</span>
            </button>

            <button
              onClick={toggleTheme}
              className={styles.controlBtn}
              aria-label={theme === 'dark' ? t.theme.light : t.theme.dark}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className={styles.mobileMenuBtn}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <div className={`${styles.mobileMenuInner} glass-header`}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.mobileLink} ${pathname === item.href ? styles.active : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
            <div className={styles.mobileControls}>
              <button
                onClick={() => setLocale(locale === 'id' ? 'en' : 'id')}
                className={styles.controlBtn}
              >
                <Languages size={16} />
                <span>{locale === 'id' ? 'ID → EN' : 'EN → ID'}</span>
              </button>
              <button onClick={toggleTheme} className={styles.controlBtn}>
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                <span>{theme === 'dark' ? t.theme.light : t.theme.dark}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
