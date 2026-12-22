import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('server unreachable'));
  }, []);

  return (
    <main>
      <h1>StudyCircle</h1>
      <p>API status: {status}</p>
    </main>
  );
}
