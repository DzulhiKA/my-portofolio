export interface Profile {
  id: string;
  name: string;
  title_id: string;
  title_en: string;
  bio_id: string;
  bio_en: string;
  avatar_url: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  cv_url: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  description_id: string;
  description_en: string;
  cover_url: string;
  tech_stack: string[];
  demo_url: string;
  repo_url: string;
  is_featured: boolean;
  order_index: number;
  created_at: string;
}

export interface Skill {
  id: string;
  category_id: string;
  category_en: string;
  name: string;
  level: number;
  icon: string;
  order_index: number;
}

export interface Experience {
  id: string;
  company: string;
  role_id: string;
  role_en: string;
  description_id: string;
  description_en: string;
  start_date: string;
  end_date: string | null;
  type: 'work' | 'education';
  logo_url: string;
  order_index: number;
}
