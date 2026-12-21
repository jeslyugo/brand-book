// Who is signed in. undefined while checking, null when signed out.
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';

export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    supabase.auth.getSession().then(({ data }) => live && setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return session;
}

/** Plain words for Supabase's sign-in and sign-up errors. */
export function authMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a minute and try again.';
  if (m.includes('invalid login')) return "That email and password don't match. Check them and try again.";
  if (m.includes('already registered') || m.includes('already been registered')) return 'There’s already an account with this email. Sign in instead.';
  if (m.includes('password') && (m.includes('at least') || m.includes('weak') || m.includes('short'))) return 'Use a password of at least 6 characters.';
  if (m.includes('valid email') || m.includes('invalid email') || m.includes('email address')) return 'That doesn’t look like an email address.';
  if (m.includes('not confirmed')) return 'This account is waiting for email confirmation, which Brand Book doesn’t use. Turn off “Confirm email” in Supabase.';
  if (m.includes('fetch') || m.includes('network')) return 'We couldn’t reach the server. Check your connection and try again.';
  return 'Something went wrong. Try again in a minute.';
}
