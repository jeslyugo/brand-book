/**
 * A small corner label saying which of the three places this is. Vercel sets
 * VITE_VERCEL_ENV when it builds: "production" for main, "preview" for every other branch.
 * Anything unexpected shows nothing, so the live app can never show a label by mistake.
 */
function place(): string | null {
  if (import.meta.env.DEV) return 'Development';
  if (import.meta.env.VITE_VERCEL_ENV === 'preview') return 'Staging';
  return null;
}

export function EnvLabel() {
  const name = place();
  return name && <div className="env-label">{name}</div>;
}
