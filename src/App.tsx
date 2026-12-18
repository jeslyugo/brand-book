import { useEffect, useState } from 'react';
import { NewClient } from './screens/NewClient';
import { Editor } from './screens/Editor';
import { Brands } from './screens/Brands';
import { deleteBrand, listBrands } from './brands';
import { useClient, type Client } from './state';

export default function App() {
  const [client, dispatch] = useClient();
  const [brands, setBrands] = useState<Client[] | null>(null);
  const [creating, setCreating] = useState(false);

  // Back on the list (or first visit): load the saved brands.
  const open = client !== null;
  useEffect(() => {
    if (open) return;
    setCreating(false);
    let live = true;
    listBrands()
      .then((all) => live && setBrands(all))
      .catch(() => live && setBrands([]));
    return () => {
      live = false;
    };
  }, [open]);

  if (client) return <Editor key={client.id} client={client} dispatch={dispatch} />;
  if (brands === null) return null;
  if (creating || brands.length === 0)
    return <NewClient dispatch={dispatch} onBack={brands.length > 0 ? () => setCreating(false) : undefined} />;
  return (
    <Brands
      brands={brands}
      onOpen={(b) => dispatch({ type: 'start', client: b })}
      onNew={() => setCreating(true)}
      onDelete={(id) => {
        setBrands(brands.filter((b) => b.id !== id));
        void deleteBrand(id).then(listBrands).then(setBrands);
      }}
    />
  );
}
