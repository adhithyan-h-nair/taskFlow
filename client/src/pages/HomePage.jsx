import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setHealth(res.data.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p>Error: {error}</p>;
  if (!health) return <p>Loading...</p>;
  return <pre>{JSON.stringify(health, null, 2)}</pre>;
}