/**
 * Supabase Client Configuration
 * Initialize the Supabase client with environment variables
 * 
 * Required .env variables:
 * - VITE_SUPABASE_URL: Your Supabase project URL
 * - VITE_SUPABASE_ANON_KEY: Your Supabase anon public key
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate that environment variables are set
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase credentials not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local"
  );
}

/**
 * Supabase client instance
 * Used for all database, auth, and storage operations
 */
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key"
);

/**
 * Check if Supabase is configured
 */
export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseAnonKey);
}

/**
 * Get configuration status for debugging
 */
export function getSupabaseStatus() {
  return {
    configured: isSupabaseConfigured(),
    url: supabaseUrl ? "✓ Set" : "✗ Missing",
    anonKey: supabaseAnonKey ? "✓ Set" : "✗ Missing",
  };
}
