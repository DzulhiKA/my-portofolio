'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isSupabaseConfigured, getSupabase } from '@/lib/supabase';
import {
  placeholderProfile,
  placeholderProjects,
  placeholderSkills,
  placeholderExperience,
} from '@/lib/placeholder-data';
import type { Profile, Project, Skill, Experience } from '@/types';
import ImageUpload from '@/components/admin/ImageUpload';
import {
  User,
  Briefcase,
  Code2,
  GraduationCap,
  Save,
  Plus,
  Trash2,
  LogOut,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import styles from './admin.module.css';

// Helper for generating valid UUID
function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c == 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'profile' | 'projects' | 'skills' | 'experience'>(
    'profile'
  );
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>(placeholderProfile);
  const [projects, setProjects] = useState<Project[]>(placeholderProjects);
  const [skills, setSkills] = useState<Skill[]>(placeholderSkills);
  const [experience, setExperience] = useState<Experience[]>(placeholderExperience);
  const [isSaving, setIsSaving] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');

  const configured = isSupabaseConfigured();

  useEffect(() => {
    // Check auth
    const loggedIn = localStorage.getItem('portfolio_admin_logged_in');
    if (!loggedIn) {
      router.push('/admin/login');
      return;
    }

    const email = localStorage.getItem('portfolio_admin_email') || 'Admin User';
    setAdminEmail(email);

    // 1. First check localStorage for user's latest saved edits
    const savedProfile = localStorage.getItem('custom_profile');
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {}
    }

    const savedProjects = localStorage.getItem('custom_projects');
    if (savedProjects) {
      try {
        setProjects(JSON.parse(savedProjects));
      } catch (e) {}
    }

    const savedSkills = localStorage.getItem('custom_skills');
    if (savedSkills) {
      try {
        setSkills(JSON.parse(savedSkills));
      } catch (e) {}
    }

    const savedExperience = localStorage.getItem('custom_experience');
    if (savedExperience) {
      try {
        setExperience(JSON.parse(savedExperience));
      } catch (e) {}
    }

    // 2. If Supabase is configured, fetch from cloud database
    if (configured) {
      const client = getSupabase();
      if (client) {
        client
          .from('profile')
          .select('*')
          .limit(1)
          .then(({ data }) => {
            if (data && data.length > 0) {
              setProfile(data[0] as Profile);
              localStorage.setItem('custom_profile', JSON.stringify(data[0]));
            }
          });

        client
          .from('projects')
          .select('*')
          .order('order_index', { ascending: true })
          .then(({ data }) => {
            if (data && data.length > 0) {
              setProjects(data as Project[]);
              localStorage.setItem('custom_projects', JSON.stringify(data));
            }
          });

        client
          .from('skills')
          .select('*')
          .order('order_index', { ascending: true })
          .then(({ data }) => {
            if (data && data.length > 0) {
              setSkills(data as Skill[]);
              localStorage.setItem('custom_skills', JSON.stringify(data));
            }
          });

        client
          .from('experience')
          .select('*')
          .order('order_index', { ascending: true })
          .then(({ data }) => {
            if (data && data.length > 0) {
              setExperience(data as Experience[]);
              localStorage.setItem('custom_experience', JSON.stringify(data));
            }
          });
      }
    }
  }, [router, configured]);

  const handleLogout = async () => {
    const client = getSupabase();
    if (client) {
      await client.auth.signOut();
    }
    localStorage.removeItem('portfolio_admin_logged_in');
    localStorage.removeItem('portfolio_admin_email');
    router.push('/admin/login');
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    // Normalize IDs to valid UUIDs
    const cleanProfile: Profile = {
      ...profile,
      id: isValidUUID(profile.id) ? profile.id : generateUUID(),
      updated_at: new Date().toISOString(),
    };

    const cleanProjects: Project[] = projects.map((p, idx) => ({
      ...p,
      id: isValidUUID(p.id) ? p.id : generateUUID(),
      order_index: idx,
    }));

    const cleanSkills: Skill[] = skills.map((s, idx) => ({
      ...s,
      id: isValidUUID(s.id) ? s.id : generateUUID(),
      order_index: idx,
    }));

    const cleanExperience: Experience[] = experience.map((e, idx) => ({
      ...e,
      id: isValidUUID(e.id) ? e.id : generateUUID(),
      order_index: idx,
    }));

    // Update local state with cleaned IDs
    setProfile(cleanProfile);
    setProjects(cleanProjects);
    setSkills(cleanSkills);
    setExperience(cleanExperience);

    // 1. Save to LocalStorage immediately
    localStorage.setItem('custom_profile', JSON.stringify(cleanProfile));
    localStorage.setItem('custom_projects', JSON.stringify(cleanProjects));
    localStorage.setItem('custom_skills', JSON.stringify(cleanSkills));
    localStorage.setItem('custom_experience', JSON.stringify(cleanExperience));

    // Broadcast instant update event to all other open tabs/windows
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('portfolio_data_updated'));
      try {
        const bc = new BroadcastChannel('portfolio_sync');
        bc.postMessage({ type: 'DATA_UPDATED' });
        bc.close();
      } catch (e) {}
    }

    // 2. If Supabase configured, sync to database
    if (configured) {
      const client = getSupabase();
      if (client) {
        try {
          // Check existing profile id
          const { data: existingProfiles } = await client.from('profile').select('id').limit(1);
          let targetProfileId = cleanProfile.id;
          if (existingProfiles && existingProfiles.length > 0) {
            targetProfileId = existingProfiles[0].id;
          }

          const { error: profErr } = await client
            .from('profile')
            .upsert({ ...cleanProfile, id: targetProfileId });

          if (profErr) {
            console.error('Profile upsert error:', profErr);
            throw new Error(`Profile: ${profErr.message}`);
          }

          // Upsert projects
          for (const p of cleanProjects) {
            const { error: projErr } = await client.from('projects').upsert(p);
            if (projErr) console.error('Project error:', projErr);
          }

          // Upsert skills
          for (const s of cleanSkills) {
            const { error: skillErr } = await client.from('skills').upsert(s);
            if (skillErr) console.error('Skill error:', skillErr);
          }

          // Upsert experience
          for (const e of cleanExperience) {
            const { error: expErr } = await client.from('experience').upsert(e);
            if (expErr) console.error('Experience error:', expErr);
          }
        } catch (err: any) {
          console.error('Supabase sync error:', err);
          setSaveError(`Tersimpan lokal, tapi gagal sync Supabase: ${err.message}`);
        }
      }
    }

    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const addProject = () => {
    const newProj: Project = {
      id: generateUUID(),
      title: 'Proyek Baru',
      description_id: 'Deskripsi proyek baru dalam bahasa Indonesia...',
      description_en: 'New project description in English...',
      cover_url: '',
      tech_stack: ['React', 'Next.js'],
      demo_url: '',
      repo_url: '',
      is_featured: false,
      order_index: projects.length,
      created_at: new Date().toISOString(),
    };
    setProjects([newProj, ...projects]);
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
  };

  const addSkill = () => {
    const newSk: Skill = {
      id: generateUUID(),
      category_id: 'Frontend',
      category_en: 'Frontend',
      name: 'Skill Baru',
      level: 80,
      icon: 'code',
      order_index: skills.length,
    };
    setSkills([...skills, newSk]);
  };

  const deleteSkill = (id: string) => {
    setSkills(skills.filter((s) => s.id !== id));
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: generateUUID(),
      company: 'Perusahaan Baru',
      role_id: 'Posisi Baru',
      role_en: 'New Role',
      description_id: 'Deskripsi pekerjaan...',
      description_en: 'Job description...',
      start_date: new Date().toISOString().split('T')[0],
      end_date: null,
      type: 'work',
      logo_url: '',
      order_index: experience.length,
    };
    setExperience([newExp, ...experience]);
  };

  const deleteExperience = (id: string) => {
    setExperience(experience.filter((e) => e.id !== id));
  };

  return (
    <div className={styles.adminWrapper}>
      <div className="container">
        {/* Top bar */}
        <div className={styles.topBar}>
          <div>
            <div className={styles.adminBadge}>
              <ShieldCheck size={14} />
              <span>{adminEmail}</span>
            </div>
            <h1 className={styles.adminTitle}>Admin Content Manager</h1>
            <p className={styles.adminSubtitle}>
              Edit konten di bawah dan klik <strong>Simpan Semua</strong>. Website portofolio Anda langsung terupdate secara <strong>realtime</strong>!
            </p>
          </div>

          <div className={styles.topActions}>
            <a href="/" target="_blank" className="btn btn-secondary" title="Buka Portofolio">
              <ExternalLink size={16} /> Lihat Web
            </a>

            <button
              onClick={handleSaveAll}
              disabled={isSaving}
              className="btn btn-primary"
            >
              {saveSuccess ? (
                <>
                  <CheckCircle2 size={16} /> Perubahan Tersimpan!
                </>
              ) : (
                <>
                  <Save size={16} /> {isSaving ? 'Menyimpan...' : 'Simpan Semua'}
                </>
              )}
            </button>

            <button onClick={handleLogout} className="btn btn-secondary">
              <LogOut size={16} /> Keluar
            </button>
          </div>
        </div>

        {saveError && (
          <div className="card" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--error)', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span>{saveError}</span>
          </div>
        )}

        {/* Tab navigation */}
        <div className={styles.tabNav}>
          <button
            className={`${styles.tabBtn} ${activeTab === 'profile' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={16} /> Profil & Biodata
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'projects' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            <Briefcase size={16} /> Proyek ({projects.length})
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'skills' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('skills')}
          >
            <Code2 size={16} /> Keahlian ({skills.length})
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'experience' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('experience')}
          >
            <GraduationCap size={16} /> Pengalaman ({experience.length})
          </button>
        </div>

        {/* TAB 1: PROFILE */}
        {activeTab === 'profile' && (
          <div className={`card ${styles.panel}`}>
            <h2 className={styles.sectionHeading}>Informasi Profil & Foto</h2>

            {/* Photo upload */}
            <div style={{ marginBottom: 'var(--space-xl)' }}>
              <ImageUpload
                label="Foto Profil (Avatar)"
                aspectRatio="square"
                value={profile.avatar_url}
                onChange={(url) => setProfile({ ...profile, avatar_url: url })}
              />
            </div>

            <div className={styles.grid2}>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Kontak</label>
                <input
                  type="email"
                  className="form-input"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Jabatan (Bahasa Indonesia)</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.title_id}
                  onChange={(e) => setProfile({ ...profile, title_id: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Jabatan (English)</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.title_en}
                  onChange={(e) => setProfile({ ...profile, title_en: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">GitHub URL</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://github.com/..."
                  value={profile.github_url}
                  onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">LinkedIn URL</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://linkedin.com/in/..."
                  value={profile.linkedin_url}
                  onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">URL CV / Resume (PDF Link)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://drive.google.com/..."
                  value={profile.cv_url}
                  onChange={(e) => setProfile({ ...profile, cv_url: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bio (Bahasa Indonesia)</label>
              <textarea
                rows={4}
                className="form-textarea"
                value={profile.bio_id}
                onChange={(e) => setProfile({ ...profile, bio_id: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio (English)</label>
              <textarea
                rows={4}
                className="form-textarea"
                value={profile.bio_en}
                onChange={(e) => setProfile({ ...profile, bio_en: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* TAB 2: PROJECTS */}
        {activeTab === 'projects' && (
          <div className={styles.itemsWrapper}>
            <div className={styles.sectionHeaderFlex}>
              <h2 className={styles.sectionHeading}>Daftar Proyek Portofolio</h2>
              <button onClick={addProject} className="btn btn-primary btn-sm">
                <Plus size={16} /> Tambah Proyek Baru
              </button>
            </div>

            {projects.map((proj, idx) => (
              <div key={proj.id} className={`card ${styles.itemCard}`}>
                <div className={styles.itemHeader}>
                  <span className={styles.itemBadge}>Proyek #{idx + 1}</span>
                  <button
                    onClick={() => deleteProject(proj.id)}
                    className={styles.deleteBtn}
                    title="Hapus proyek"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {/* Cover Image Upload */}
                <ImageUpload
                  label="Gambar Cover Proyek"
                  aspectRatio="video"
                  value={proj.cover_url}
                  onChange={(url) => {
                    const updated = [...projects];
                    updated[idx].cover_url = url;
                    setProjects(updated);
                  }}
                />

                <div className={styles.grid2}>
                  <div className="form-group">
                    <label className="form-label">Judul Proyek</label>
                    <input
                      type="text"
                      className="form-input"
                      value={proj.title}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[idx].title = e.target.value;
                        setProjects(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tech Stack (Pisahkan dengan koma)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="React, Next.js, PostgreSQL, Tailwind"
                      value={proj.tech_stack.join(', ')}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[idx].tech_stack = e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setProjects(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">URL Live Demo (Opsional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="https://myproject.com"
                      value={proj.demo_url}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[idx].demo_url = e.target.value;
                        setProjects(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">URL GitHub Repo (Opsional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="https://github.com/username/project"
                      value={proj.repo_url}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[idx].repo_url = e.target.value;
                        setProjects(updated);
                      }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi (Bahasa Indonesia)</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={proj.description_id}
                    onChange={(e) => {
                      const updated = [...projects];
                      updated[idx].description_id = e.target.value;
                      setProjects(updated);
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi (English)</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={proj.description_en}
                    onChange={(e) => {
                      const updated = [...projects];
                      updated[idx].description_en = e.target.value;
                      setProjects(updated);
                    }}
                  />
                </div>

                <div className={styles.checkboxRow}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={proj.is_featured}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[idx].is_featured = e.target.checked;
                        setProjects(updated);
                      }}
                    />
                    Tampilkan sebagai Proyek Unggulan (Featured) di Beranda
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: SKILLS */}
        {activeTab === 'skills' && (
          <div className={styles.itemsWrapper}>
            <div className={styles.sectionHeaderFlex}>
              <h2 className={styles.sectionHeading}>Daftar Keahlian (Skills)</h2>
              <button onClick={addSkill} className="btn btn-primary btn-sm">
                <Plus size={16} /> Tambah Skill
              </button>
            </div>

            <div className={styles.skillsGrid}>
              {skills.map((sk, idx) => (
                <div key={sk.id} className={`card ${styles.skillEditCard}`}>
                  <div className={styles.itemHeader}>
                    <span className={styles.itemBadge}>Skill #{idx + 1}</span>
                    <button
                      onClick={() => deleteSkill(sk.id)}
                      className={styles.deleteBtn}
                      title="Hapus skill"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nama Skill</label>
                    <input
                      type="text"
                      className="form-input"
                      value={sk.name}
                      onChange={(e) => {
                        const updated = [...skills];
                        updated[idx].name = e.target.value;
                        setSkills(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Kategori</label>
                    <input
                      type="text"
                      className="form-input"
                      value={sk.category_id}
                      placeholder="Frontend / Backend / Tools"
                      onChange={(e) => {
                        const updated = [...skills];
                        updated[idx].category_id = e.target.value;
                        updated[idx].category_en = e.target.value;
                        setSkills(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <div className="flex justify-between">
                      <label className="form-label">Tingkat Penguasaan</label>
                      <span className="text-sm font-semibold">{sk.level}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      className="w-full"
                      value={sk.level}
                      onChange={(e) => {
                        const updated = [...skills];
                        updated[idx].level = Number(e.target.value);
                        setSkills(updated);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: EXPERIENCE */}
        {activeTab === 'experience' && (
          <div className={styles.itemsWrapper}>
            <div className={styles.sectionHeaderFlex}>
              <h2 className={styles.sectionHeading}>Pengalaman Kerja & Pendidikan</h2>
              <button onClick={addExperience} className="btn btn-primary btn-sm">
                <Plus size={16} /> Tambah Pengalaman
              </button>
            </div>

            {experience.map((exp, idx) => (
              <div key={exp.id} className={`card ${styles.itemCard}`}>
                <div className={styles.itemHeader}>
                  <span className={styles.itemBadge}>
                    {exp.type === 'work' ? '💼 Pekerjaan' : '🎓 Pendidikan'} #{idx + 1}
                  </span>
                  <button
                    onClick={() => deleteExperience(exp.id)}
                    className={styles.deleteBtn}
                    title="Hapus pengalaman"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {/* Company / Institution Logo */}
                <ImageUpload
                  label="Logo Perusahaan / Institusi"
                  aspectRatio="square"
                  value={exp.logo_url || ''}
                  onChange={(url) => {
                    const updated = [...experience];
                    updated[idx].logo_url = url;
                    setExperience(updated);
                  }}
                />

                <div className={styles.grid2}>
                  <div className="form-group">
                    <label className="form-label">Perusahaan / Institusi</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.company}
                      onChange={(e) => {
                        const updated = [...experience];
                        updated[idx].company = e.target.value;
                        setExperience(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tipe</label>
                    <select
                      className="form-input"
                      value={exp.type}
                      onChange={(e) => {
                        const updated = [...experience];
                        updated[idx].type = e.target.value as 'work' | 'education';
                        setExperience(updated);
                      }}
                    >
                      <option value="work">Pekerjaan (Work)</option>
                      <option value="education">Pendidikan (Education)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Jabatan/Gelar (Bahasa Indonesia)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.role_id}
                      onChange={(e) => {
                        const updated = [...experience];
                        updated[idx].role_id = e.target.value;
                        setExperience(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Jabatan/Gelar (English)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.role_en}
                      onChange={(e) => {
                        const updated = [...experience];
                        updated[idx].role_en = e.target.value;
                        setExperience(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tanggal Mulai</label>
                    <input
                      type="date"
                      className="form-input"
                      value={exp.start_date}
                      onChange={(e) => {
                        const updated = [...experience];
                        updated[idx].start_date = e.target.value;
                        setExperience(updated);
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Tanggal Selesai (Kosongkan jika Masih Berjalan)</label>
                    <input
                      type="date"
                      className="form-input"
                      value={exp.end_date || ''}
                      onChange={(e) => {
                        const updated = [...experience];
                        updated[idx].end_date = e.target.value ? e.target.value : null;
                        setExperience(updated);
                      }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Tanggung Jawab / Prestasi (ID)</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={exp.description_id}
                    onChange={(e) => {
                      const updated = [...experience];
                      updated[idx].description_id = e.target.value;
                      setExperience(updated);
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Tanggung Jawab / Prestasi (EN)</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={exp.description_en}
                    onChange={(e) => {
                      const updated = [...experience];
                      updated[idx].description_en = e.target.value;
                      setExperience(updated);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
