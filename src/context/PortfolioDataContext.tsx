'use client';

import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isSupabaseConfigured, getSupabase } from '@/lib/supabase';
import {
  placeholderProfile,
  placeholderProjects,
  placeholderSkills,
  placeholderExperience,
} from '@/lib/placeholder-data';
import type { Profile, Project, Skill, Experience } from '@/types';

interface PortfolioDataContextType {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  loading: boolean;
  refetchData: () => Promise<void>;
}

const PortfolioDataContext = createContext<PortfolioDataContextType | undefined>(undefined);

export function PortfolioDataProvider({
  children,
  initialProfile = placeholderProfile,
  initialProjects = placeholderProjects,
  initialSkills = placeholderSkills,
  initialExperience = placeholderExperience,
}: {
  children: ReactNode;
  initialProfile?: Profile;
  initialProjects?: Project[];
  initialSkills?: Skill[];
  initialExperience?: Experience[];
}) {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [experience, setExperience] = useState<Experience[]>(initialExperience);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    // 1. Check localStorage first (instant local changes / offline fallback)
    try {
      const localProf = localStorage.getItem('custom_profile');
      if (localProf) setProfile(JSON.parse(localProf));

      const localProj = localStorage.getItem('custom_projects');
      if (localProj) setProjects(JSON.parse(localProj));

      const localSkills = localStorage.getItem('custom_skills');
      if (localSkills) setSkills(JSON.parse(localSkills));

      const localExp = localStorage.getItem('custom_experience');
      if (localExp) setExperience(JSON.parse(localExp));
    } catch (e) {
      console.error('Error reading localStorage:', e);
    }

    // 2. Fetch from Supabase if configured
    if (isSupabaseConfigured()) {
      const client = getSupabase();
      if (client) {
        try {
          const [profRes, projRes, skillRes, expRes] = await Promise.all([
            client.from('profile').select('*').limit(1),
            client.from('projects').select('*').order('order_index', { ascending: true }),
            client.from('skills').select('*').order('order_index', { ascending: true }),
            client.from('experience').select('*').order('order_index', { ascending: true }),
          ]);

          if (profRes.data && profRes.data.length > 0) {
            setProfile(profRes.data[0] as Profile);
            localStorage.setItem('custom_profile', JSON.stringify(profRes.data[0]));
          }
          if (projRes.data && projRes.data.length > 0) {
            setProjects(projRes.data as Project[]);
            localStorage.setItem('custom_projects', JSON.stringify(projRes.data));
          }
          if (skillRes.data && skillRes.data.length > 0) {
            setSkills(skillRes.data as Skill[]);
            localStorage.setItem('custom_skills', JSON.stringify(skillRes.data));
          }
          if (expRes.data && expRes.data.length > 0) {
            setExperience(expRes.data as Experience[]);
            localStorage.setItem('custom_experience', JSON.stringify(expRes.data));
          }
        } catch (e) {
          console.error('Error fetching Supabase data:', e);
        }
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();

    // Listen to local update events from Admin tab
    const handleLocalUpdate = () => {
      loadData();
    };

    window.addEventListener('portfolio_data_updated', handleLocalUpdate);
    window.addEventListener('storage', handleLocalUpdate);

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('portfolio_sync');
      bc.onmessage = () => {
        loadData();
      };
    } catch (e) {}

    // Setup Supabase Realtime Listener if configured
    if (isSupabaseConfigured()) {
      const client = getSupabase();
      if (client) {
        const channel = client
          .channel('realtime-portfolio-channel')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'profile' }, () => {
            loadData();
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
            loadData();
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'skills' }, () => {
            loadData();
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'experience' }, () => {
            loadData();
          })
          .subscribe();

        return () => {
          window.removeEventListener('portfolio_data_updated', handleLocalUpdate);
          window.removeEventListener('storage', handleLocalUpdate);
          if (bc) bc.close();
          client.removeChannel(channel);
        };
      }
    }

    return () => {
      window.removeEventListener('portfolio_data_updated', handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
      if (bc) bc.close();
    };
  }, []);

  return (
    <PortfolioDataContext.Provider
      value={{
        profile,
        projects,
        skills,
        experience,
        loading,
        refetchData: loadData,
      }}
    >
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  const context = useContext(PortfolioDataContext);
  if (!context) {
    throw new Error('usePortfolioData must be used within a PortfolioDataProvider');
  }
  return context;
}
