'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowRight, Download, Sparkles } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';
import type { Profile, Project } from '@/types';
import styles from './HeroSection.module.css';

interface HeroSectionProps {
  profile: Profile;
  featuredProjects: Project[];
}

export default function HeroSection({ profile, featuredProjects }: HeroSectionProps) {
  const { locale, t } = useLanguage();
  const title = locale === 'id' ? profile.title_id : profile.title_en;

  return (
    <section className={styles.hero}>
      <div className="container">
        <div className={styles.heroContent}>
          {/* Featured badge */}
          {featuredProjects.length > 0 && (
            <Reveal delay={0}>
              <Link href="/projects" className={styles.featuredBadge}>
                <Sparkles size={14} />
                <strong>{featuredProjects[0]?.title}</strong>
                <span className={styles.badgeDivider} />
                <span className={styles.badgeLabel}>{t.hero.featuredWork}</span>
              </Link>
            </Reveal>
          )}

          {/* Main heading */}
          <Reveal delay={0.1}>
            <h1 className={styles.heading}>
              <span className={styles.greeting}>{t.hero.greeting}</span>{' '}
              <span className="gradient-text">{profile.name}</span>
            </h1>
          </Reveal>

          {/* Subtitle */}
          <Reveal delay={0.2}>
            <p className={styles.subtitle}>
              {t.hero.greeting.includes('saya') ? 'Seorang ' : "A "}
              <strong>{title}</strong>
              {locale === 'id'
                ? ' yang membangun aplikasi web modern, scalable, dengan kode bersih dan desain intuitif.'
                : ' crafting modern, scalable web applications with clean code and intuitive design.'}
            </p>
          </Reveal>

          {/* CTA Buttons */}
          <Reveal delay={0.3}>
            <div className={styles.actions}>
              <Link href="/projects" className="btn btn-primary">
                {t.hero.viewProjects}
                <ArrowRight size={16} />
              </Link>
              {profile.cv_url && profile.cv_url !== '#' && (
                <a href={profile.cv_url} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <Download size={16} />
                  {t.hero.downloadCV}
                </a>
              )}
              <Link href="/about" className="btn btn-secondary">
                <div className={styles.avatarSmall}>
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.name} />
                  ) : (
                    <span>{profile.name.charAt(0)}</span>
                  )}
                </div>
                {t.nav.about} — {profile.name}
              </Link>
            </div>
          </Reveal>

          {/* Featured projects preview */}
          {featuredProjects.length > 0 && (
            <Reveal delay={0.4}>
              <div className={styles.projectsPreview}>
                {featuredProjects.slice(0, 2).map((project) => (
                  <Link key={project.id} href="/projects" className={styles.projectCard}>
                    <div className={styles.projectCover}>
                      {project.cover_url ? (
                        <img src={project.cover_url} alt={project.title} />
                      ) : (
                        <div className="project-cover-placeholder">
                          <Sparkles size={32} />
                        </div>
                      )}
                    </div>
                    <div className={styles.projectInfo}>
                      <h3>{project.title}</h3>
                      <p>{locale === 'id' ? project.description_id : project.description_en}</p>
                      <div className={styles.techStack}>
                        {project.tech_stack.slice(0, 3).map((tech) => (
                          <span key={tech} className="tag">{tech}</span>
                        ))}
                        {project.tech_stack.length > 3 && (
                          <span className="tag">+{project.tech_stack.length - 3}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
