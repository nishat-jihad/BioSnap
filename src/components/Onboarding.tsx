import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface OnboardingProps {
  user: User;
}

export default function Onboarding({ user }: OnboardingProps) {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await setDoc(doc(db, 'users', user.uid), {
        fullName,
        username: username.toLowerCase().replace(/\s+/g, ''),
        email: user.email,
        links: [],
        playlists: []
      });
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="wrap">
      <form onSubmit={handleSubmit} className="auth" style={{ maxWidth: 420, margin: '40px auto 80px' }}>
        <h2>Set up your profile</h2>
        <input required placeholder="Full name" aria-label="Full name" value={fullName} onChange={e => setFullName(e.target.value)} />
        <input required placeholder="Username" aria-label="Username" value={username} onChange={e => setUsername(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="solid" disabled={loading}>{loading ? 'Setting up...' : 'Save profile'}</button>
      </form>
    </div>
  );
}
