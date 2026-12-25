import React, { useState, useEffect } from 'react';
import { signInWithRedirect, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, getRedirectResult } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

const isWebView = () => {
  const ua = navigator.userAgent.toLowerCase();
  return ua.includes('wv') || ua.includes('webview') || (ua.includes('android') && ua.includes('version/'));
};

export default function Landing() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [signup, setSignup] = useState(false);

  useEffect(() => {
    getRedirectResult(auth).catch((err: any) => {
      if (err?.message) setError(err.message);
    });
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      if (isWebView()) {
        await signInWithRedirect(auth, googleProvider);
      } else {
        await signInWithPopup(auth, googleProvider);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch (err: any) {
        if (err.code === 'auth/email-already-in-use') {
          await signInWithEmailAndPassword(auth, email, password);
        } else {
          throw err;
        }
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="wrap"><div className="auth-row">
      <div><h1>Your saved links are waiting.</h1><p className="lead">Everything you saved is right where you left it. Sign in to pick up your reading list, study resources, project tools and quick notes without digging through chats or browser tabs.</p><div className="pts"><div><h3>One-click access</h3><p>Open your favourite sites without searching your history again.</p></div><div><h3>Notes beside links</h3><p>Write down why you saved something, or what to do next.</p></div><div><h3>Easy to organise</h3><p>Group items into playlists and pin the ones you use daily.</p></div><div><h3>Free to use</h3><p>Save, edit, copy and delete your links at no cost.</p></div></div><p className="lead">New here? Create an account and add your first link. All you need is a title, a short subtitle and the address.</p></div>
      <form onSubmit={handleEmailAuth} className="auth">
        <h2>{signup ? 'Create your account' : 'Welcome back'}</h2>
        <button type="button" className="google" onClick={handleGoogleSignIn}><img src="/google.png" alt="" />Continue with Google</button>
        <span>or</span>
        <input type="email" required placeholder="Email" aria-label="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" required minLength={6} placeholder="Password" aria-label="Password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="solid">{signup ? 'Create account' : 'Sign in'}</button>
        <p>Sign in to reach your saved links and notes from any device.</p>
        <p><button type="button" className="link" onClick={() => setSignup(!signup)}>{signup ? 'I already have an account' : 'Create a new account'}</button></p>
      </form>
    </div></div>
  );
}
