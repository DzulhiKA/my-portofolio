'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Reveal from '@/components/ui/Reveal';
import { Briefcase, GraduationCap, Calendar } from 'lucide-react';
import type { Experience } from '@/types';
import styles from './ExperienceSection.module.css';

interface ExperienceSectionProps {
  experiences: Experience[];
}

export default function ExperienceSection({ experiences }: ExperienceSectionProps) {
  const { locale, t } = useLanguage();
  const [tab, setTab] = useState<'work' | 'education'>('work');

  const filteredExp = experiences.filter((e) => e.type === tab);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <section className="section" id="experience">
      <div className="container container-sm">
        <Reveal>
          <div className="section-header">
            <h2>{t.experience.title}</h2>
            <div className="divider" />
            <p>{t.experience.subtitle}</p>
          </div>
        </Reveal>

        {/* Tab switch */}
        <Reveal delay={0.1}>
          <div className="tab-filters">
            <button
              className={`tab-btn ${tab === 'work' ? 'active' : ''}`}
              onClick={() => setTab('work')}
            >
              <span className={styles.tabIcon}>
                <Briefcase size={15} />
              </span>
              {t.experience.work}
            </button>
            <button
              className={`tab-btn ${tab === 'education' ? 'active' : ''}`}
              onClick={() => setTab('education')}
            >
              <span className={styles.tabIcon}>
                <GraduationCap size={16} />
              </span>
              {t.experience.education}
            </button>
          </div>
        </Reveal>

        {/* Timeline */}
        <div className="timeline">
          {filteredExp.map((item, idx) => {
            const role = locale === 'id' ? item.role_id : item.role_en;
            const desc = locale === 'id' ? item.description_id : item.description_en;
            const isOngoing = item.end_date === null;

            return (
              <Reveal key={item.id} delay={0.15 * (idx + 1)}>
                <div className="timeline-item">
                  <div className={`timeline-dot ${isOngoing ? 'active' : ''}`} />
                  <div className={`card ${styles.expCard}`}>
                    <div className={styles.expHeader}>
                      <div className={styles.expHeaderLeft}>
                        {item.logo_url ? (
                          <div className={styles.logoWrapper}>
                            <img
                              src={item.logo_url}
                              alt={item.company}
                              className={styles.companyLogo}
                            />
                          </div>
                        ) : (
                          <div className={styles.logoFallback}>
                            {item.type === 'work' ? (
                              <Briefcase size={20} className={styles.fallbackIcon} />
                            ) : (
                              <GraduationCap size={20} className={styles.fallbackIcon} />
                            )}
                          </div>
                        )}
                        <div>
                          <h3 className={styles.expRole}>{role}</h3>
                          <h4 className={styles.expCompany}>{item.company}</h4>
                        </div>
                      </div>
                      <div className={styles.expDate}>
                        <Calendar size={13} />
                        <span>
                          {formatDate(item.start_date)} -{' '}
                          {item.end_date ? formatDate(item.end_date) : t.experience.present}
                        </span>
                      </div>
                    </div>
                    {desc && <p className={styles.expDesc}>{desc}</p>}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
