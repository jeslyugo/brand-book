import { useId, useState, type FormEvent } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { authMessage } from '../auth';

type Mode = 'signup' | 'signin';
const MIN_PASSWORD = 6;

export function SignIn() {
  const [mode, setMode] = useState<Mode>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();
  const hintId = useId();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim()) return setError('Add your email address.');
    if (password.length < MIN_PASSWORD) return setError(`Use a password of at least ${MIN_PASSWORD} characters.`);
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        // Signing up should sign in at once ("Confirm email" is off). An empty session means it's still on.
        if (!data.session) setError(authMessage('Email not confirmed'));
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
    } catch (err) {
      setError(authMessage(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  }

  const signup = mode === 'signup';
  return (
    <div className="start">
      <header className="topbar">
        <span className="wordmark">Brand Book</span>
      </header>

      <form className="start-card card auth-card" onSubmit={submit} noValidate>
        <div className="start-intro">
          <span className="eyebrow">{signup ? 'Create your account' : 'Welcome back'}</span>
          <h1 className="display">{signup ? 'Start making brand books' : 'Sign in'}</h1>
          <p className="body-lg muted" style={{ margin: 0 }}>
            {signup ? 'Your clients are saved to your account, so you can come back to any of them.' : 'Your clients are where you left them.'}
          </p>
        </div>

        <div className="seg auth-switch" role="group" aria-label="Sign up or sign in">
          <button type="button" aria-pressed={signup} onClick={() => { setMode('signup'); setError(''); }}>
            Create account
          </button>
          <button type="button" aria-pressed={!signup} onClick={() => { setMode('signin'); setError(''); }}>
            Sign in
          </button>
        </div>

        <div className="field">
          <label className="field-label" htmlFor={emailId}>
            Email
          </label>
          <input
            id={emailId}
            className="input"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={error ? errorId : undefined}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor={passwordId}>
            Password
          </label>
          <input
            id={passwordId}
            className="input"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={[signup ? hintId : '', error ? errorId : ''].join(' ').trim() || undefined}
          />
          {signup && (
            <span id={hintId} className="small muted">
              At least {MIN_PASSWORD} characters.
            </span>
          )}
        </div>

        {error && (
          <p id={errorId} className="field-error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-accent btn-lg auth-submit" disabled={busy}>
          {busy ? <LoaderCircle className="spin" aria-hidden="true" /> : null}
          {busy ? (signup ? 'Creating your account…' : 'Signing in…') : signup ? 'Create account' : 'Sign in'}
          {!busy && <ArrowRight aria-hidden="true" />}
        </button>
      </form>
    </div>
  );
}
