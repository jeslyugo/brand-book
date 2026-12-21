import { useEffect, useState } from 'react';
import { NewClient } from './screens/NewClient';
import { Editor } from './screens/Editor';
import { Brands } from './screens/Brands';
import { SignIn } from './screens/SignIn';
import { deleteBrand, dropPendingSaves, flushSaves, importLocalBrands, listBrands } from './brands';
import { clearTabClient, useClient, type Client } from './state';
import { useSession } from './auth';
import { supabase, supabaseReady } from './lib/supabase';

export default function App() {
  const session = useSession();
  if (!supabaseReady) return <Notice text="Brand Book isn't set up yet: its Supabase settings are missing." />;
  if (session === undefined) return null;
  if (!session) return <SignIn />;
  return <Signedin key={session.user.id} email={session.user.email ?? ''} />;
}

/** Brings over brands made before sign-in, then opens the workspace. */
function Signedin({ email }: { email: string }) {
  const [ready, setReady] = useState(false);
  const [imported, setImported] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    importLocalBrands()
      .then((n) => live && (setImported(n), setReady(true)))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  if (failed) return <Notice text="We couldn't bring over the brands saved in this browser. Check your connection and reload the page." />;
  if (!ready) return null;
  return <Workspace email={email} imported={imported} />;
}

async function signOut() {
  await flushSaves().catch(() => undefined);
  dropPendingSaves();
  clearTabClient();
  await supabase.auth.signOut();
}

function Workspace({ email, imported }: { email: string; imported: number }) {
  const [client, dispatch] = useClient();
  const [brands, setBrands] = useState<Client[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [creating, setCreating] = useState(false);

  // Back on the list (or first visit): load this person's clients.
  const open = client !== null;
  useEffect(() => {
    if (open) return;
    setCreating(false);
    let live = true;
    listBrands()
      .then((all) => live && (setBrands(all), setLoadError(false)))
      .catch(() => live && setLoadError(true));
    return () => {
      live = false;
    };
  }, [open]);

  if (client) return <Editor key={client.id} client={client} dispatch={dispatch} />;
  if (loadError) return <Notice text="We couldn't load your brands. Check your connection and reload the page." />;
  if (brands === null) return <Notice text="Loading your brands…" quiet />;
  if (creating || brands.length === 0)
    return <NewClient dispatch={dispatch} onBack={brands.length > 0 ? () => setCreating(false) : undefined} onSignOut={brands.length === 0 ? signOut : undefined} />;
  return (
    <Brands
      brands={brands}
      email={email}
      imported={imported}
      onSignOut={signOut}
      onOpen={(b) => dispatch({ type: 'start', client: b })}
      onNew={() => setCreating(true)}
      onDelete={(id) => {
        setBrands(brands.filter((b) => b.id !== id));
        void deleteBrand(id)
          .then(listBrands)
          .then(setBrands)
          .catch(() => setLoadError(true));
      }}
    />
  );
}

function Notice({ text, quiet }: { text: string; quiet?: boolean }) {
  return (
    <div className="start">
      <header className="topbar">
        <span className="wordmark">Brand Book</span>
      </header>
      <div className="start-card card">
        <p className={quiet ? 'body-lg muted' : 'body-lg'} role={quiet ? 'status' : 'alert'} style={{ margin: 0 }}>
          {text}
        </p>
      </div>
    </div>
  );
}
