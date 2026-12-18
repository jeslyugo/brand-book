import { NewClient } from './screens/NewClient';
import { Editor } from './screens/Editor';
import { useClient } from './state';

export default function App() {
  const [client, dispatch] = useClient();
  return client ? <Editor key={client.id} client={client} dispatch={dispatch} /> : <NewClient dispatch={dispatch} />;
}
