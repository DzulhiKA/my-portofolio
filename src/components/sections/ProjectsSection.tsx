'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Reveal from '@/components/ui/Reveal';
import { ExternalLink, Sparkles } from 'lucide-react';
import type { Project } from '@/types';
import styles from './ProjectsSection.module.css';

interface ProjectsSectionProps {
  projects: Project[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { locale, t } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'featured'>('all');

  const filteredProjects = projects.filter((p) => {
    if (filter === 'featured') return p.is_featured;
    return true;
  });

  return (
    <section className="section" id="projects">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <h2>{t.projects.title}</h2>
            <div className="divider" />
            <p>{t.projects.subtitle}</p>
          </div>
        </Reveal>

        {/* Filter buttons */}
        <Reveal delay={0.1}>
          <div className="tab-filters">
            <button
              className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {t.projects.all}
            </button>
            <button
              className={`tab-btn ${filter === 'featured' ? 'active' : ''}`}
              onClick={() => setFilter('featured')}
            >
              {t.projects.featured}
            </button>
          </div>
        </Reveal>

        {/* Projects Grid */}
        <div className="grid-2">
          {filteredProjects.map((project, index) => {
            const desc = locale === 'id' ? project.description_id : project.description_en;
            return (
              <Reveal key={project.id} delay={0.1 * (index + 1)}>
                <div className={`card ${styles.projectCard}`}>
                  <div className={styles.coverWrapper}>
                    {project.cover_url ? (
                      <img
                        src={project.cover_url}
                        alt={project.title}
                        className={styles.coverImage}
                      />
                    ) : (
                      <div className={styles.coverPlaceholder}>
                        <Sparkles size={40} className={styles.sparkleIcon} />
                      </div>
                    )}
                    {project.is_featured && (
                      <div className={styles.featuredBadge}>{t.projects.featured}</div>
                    )}
                  </div>

                  <div className={styles.projectBody}>
                    <h3 className={styles.projectTitle}>{project.title}</h3>
                    <p className={styles.projectDesc}>{desc}</p>

                    <div className={styles.techStack}>
                      {project.tech_stack.map((tech) => (
                        <span key={tech} className="tag">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className={styles.projectActions}>
                      {project.demo_url && (
                        <a
                          href={project.demo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          <ExternalLink size={14} />
                          {t.projects.viewDemo}
                        </a>
                      )}
                      {project.repo_url && (
                        <a
                          href={project.repo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-secondary btn-sm"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                            <path d="M9 18c-4.51 2-5-2-7-2" />
                          </svg>
                          {t.projects.viewCode}
                        </a>
                      )}
                    </div>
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
