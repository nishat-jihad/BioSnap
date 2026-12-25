import { useState } from 'react';
import { signOut, User } from 'firebase/auth';
import { auth } from '../lib/firebase';

type Props = { user: User | null; onHome: () => void; onSignIn: () => void; onContact: () => void; onAbout: () => void };

export default function Navbar({ user, onHome, onSignIn, onContact, onAbout }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <header><div className="wrap">
      <img className="logo" src="/logo.png" alt="LinkChain" onClick={onHome} />
      <button id="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
      <nav id="nav" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
        <button className="text" onClick={onAbout}>About</button>
        <button className="text" onClick={onContact}>Contact</button>
        <button className="black" id="auth" onClick={() => (user ? signOut(auth) : onSignIn())}>{user ? 'Logout' : 'Sign in'}</button>
      </nav>
    </div></header>
  );
}
