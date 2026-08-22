'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Reveal from '@/components/ui/Reveal';
import type { Profile } from '@/types';
import styles from './AboutSection.module.css';

interface AboutSectionProps {
  profile: Profile;
}

export default function AboutSection({ profile }: AboutSectionProps) {
  const { locale, t } = useLanguage();
  const bio = locale === 'id' ? profile.bio_id : profile.bio_en;
  const title = locale === 'id' ? profile.title_id : profile.title_en;

  return (
    <section className="section" id="about">
      <div className="container container-sm">
        <Reveal>
          <div className="section-header">
            <h2>{t.about.title}</h2>
            <div className="divider" />
            <p>{t.about.subtitle}</p>
          </div>
        </Reveal>

        <div className={styles.aboutGrid}>
          {/* Avatar */}
          <Reveal delay={0.1} direction="left">
            <div className={styles.avatarSection}>
              <div className={styles.avatarWrapper}>
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.name} className={styles.avatar} />
                ) : (
                  <div className={styles.avatarPlaceholder}>
                    {profile.name.charAt(0)}
                  </div>
                )}
                <div className={styles.avatarRing} />
              </div>
              <h3 className={styles.name}>{profile.name}</h3>
              <p className={styles.title}>{title}</p>
            </div>
          </Reveal>

          {/* Bio + Stats */}
          <Reveal delay={0.2} direction="right">
            <div className={styles.bioSection}>
              <p className={styles.bio}>{bio}</p>

              <div className={styles.stats}>
                <div className="stat-card card">
                  <div className="stat-number">3+</div>
                  <div className="stat-label">{t.about.yearsExp}</div>
                </div>
                <div className="stat-card card">
                  <div className="stat-number">10+</div>
                  <div className="stat-label">{t.about.projectsDone}</div>
                </div>
                <div className="stat-card card">
                  <div className="stat-number">8+</div>
                  <div className="stat-label">{t.about.techStack}</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
