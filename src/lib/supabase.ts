import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Check if Supabase is configured with valid strings
export const isSupabaseConfigured = () => {
  return (
    typeof supabaseUrl === 'string' &&
    supabaseUrl.trim().length > 0 &&
    supabaseUrl.startsWith('http') &&
    typeof supabaseAnonKey === 'string' &&
    supabaseAnonKey.trim().length > 0
  );
};

// Safe client wrapper that avoids throwing when unconfigured
let client: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient | null => {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
};

// Dummy proxy object for direct supabase imports
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const activeClient = getSupabase();
    if (!activeClient) {
      // Return a dummy chainable object that returns empty data
      return () => ({
        select: () => ({
          single: async () => ({ data: null, error: null }),
          order: () => async () => ({ data: [], error: null }),
        }),
        upsert: async () => ({ data: null, error: null }),
        from: () => ({
          select: () => ({
            single: async () => ({ data: null, error: null }),
            order: async () => ({ data: [], error: null }),
          }),
          upsert: async () => ({ data: null, error: null }),
        }),
        auth: {
          signInWithPassword: async () => ({
            data: { session: null },
            error: new Error('Supabase not configured'),
          }),
          signOut: async () => ({ error: null }),
        },
      });
    }
    return (activeClient as any)[prop];
  },
});
