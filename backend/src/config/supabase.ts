import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from './env.js';

let supabaseClient: SupabaseClient | null = null;
const isSupabaseConfigured =
  config.supabase.url &&
  config.supabase.anonKey &&
  !config.supabase.url.includes('mock') &&
  config.supabase.anonKey !== 'mock-anon-key';

if (isSupabaseConfigured) {
  try {
    supabaseClient = createClient(config.supabase.url, config.supabase.serviceRoleKey || config.supabase.anonKey);
    console.log('[Supabase] Initialized real Supabase connection to:', config.supabase.url);
  } catch (err) {
    console.warn('[Supabase] Failed to initialize Supabase client, running in local store mode:', err);
  }
} else {
  console.log('[Supabase] Running with resilient in-memory / local storage mode.');
}

export { supabaseClient, isSupabaseConfigured };
