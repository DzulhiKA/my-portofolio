'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Reveal from '@/components/ui/Reveal';
import type { Skill } from '@/types';
import styles from './SkillsSection.module.css';

interface SkillsSectionProps {
  skills: Skill[];
}

export default function SkillsSection({ skills }: SkillsSectionProps) {
  const { locale, t } = useLanguage();

  // Group skills by category
  const categories = Array.from(
    new Set(skills.map((s) => (locale === 'id' ? s.category_id : s.category_en)))
  );

  return (
    <section className="section" id="skills">
      <div className="container container-sm">
        <Reveal>
          <div className="section-header">
            <h2>{t.skills.title}</h2>
            <div className="divider" />
            <p>{t.skills.subtitle}</p>
          </div>
        </Reveal>

        <div className={styles.categoriesWrapper}>
          {categories.map((cat, catIdx) => {
            const catSkills = skills.filter((s) =>
              (locale === 'id' ? s.category_id : s.category_en) === cat
            );

            return (
              <Reveal key={cat} delay={0.15 * (catIdx + 1)}>
                <div className={`card ${styles.categoryCard}`}>
                  <h3 className={styles.categoryTitle}>{cat}</h3>
                  <div className={styles.skillsList}>
                    {catSkills.map((skill) => (
                      <div key={skill.id} className={styles.skillItem}>
                        <div className={styles.skillHeader}>
                          <span className={styles.skillName}>{skill.name}</span>
                          <span className={styles.skillLevel}>{skill.level}%</span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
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
