import { supabase, isSupabaseConfigured } from './supabase';
import {
  placeholderProfile,
  placeholderProjects,
  placeholderSkills,
  placeholderExperience,
} from './placeholder-data';
import type { Profile, Project, Skill, Experience } from '@/types';

export async function getProfile(): Promise<Profile> {
  if (!isSupabaseConfigured()) return placeholderProfile;
  const { data, error } = await supabase.from('profile').select('*').single();
  if (error || !data) return placeholderProfile;
  return data as Profile;
}

export async function getProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured()) return placeholderProjects;
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('order_index', { ascending: true });
  if (error || !data) return placeholderProjects;
  return data as Project[];
}

export async function getSkills(): Promise<Skill[]> {
  if (!isSupabaseConfigured()) return placeholderSkills;
  const { data, error } = await supabase
    .from('skills')
    .select('*')
    .order('order_index', { ascending: true });
  if (error || !data) return placeholderSkills;
  return data as Skill[];
}

export async function getExperience(): Promise<Experience[]> {
  if (!isSupabaseConfigured()) return placeholderExperience;
  const { data, error } = await supabase
    .from('experience')
    .select('*')
    .order('order_index', { ascending: true });
  if (error || !data) return placeholderExperience;
  return data as Experience[];
}
