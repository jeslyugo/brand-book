// The one Supabase client. Only the publishable key reaches the browser; every table
// is guarded by Row Level Security, so this key alone can't read anyone's data.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** False when the two settings are missing (for example, a deploy without them). */
export const supabaseReady = Boolean(url && key);

export const supabase: SupabaseClient = createClient(url ?? 'http://localhost', key ?? 'missing', {
  auth: { persistSession: true, autoRefreshToken: true },
});
