import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, LinkItem } from '../types';

interface LinkCardProps {
  link: LinkItem;
  user: User;
  profile: UserProfile;
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return '';
  }
}

export default function LinkCard({ link, user, profile }: LinkCardProps) {
  const [copied, setCopied] = useState(false);
  const [faviconError, setFaviconError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ title: link.title, subtitle: link.subtitle || '', url: link.url });

  const togglePin = async () => {
    const updatedLinks = profile.links.map(l => l.id === link.id ? { ...l, pinned: !l.pinned } : l);
    await updateDoc(doc(db, 'users', user.uid), { links: updatedLinks });
  };

  const changeColor = async (color: string) => {
    const updatedLinks = profile.links.map(l => l.id === link.id ? { ...l, color } : l);
    await updateDoc(doc(db, 'users', user.uid), { links: updatedLinks });
  };

  const deleteLink = async () => {
    const updatedLinks = profile.links.filter(l => l.id !== link.id);
    await updateDoc(doc(db, 'users', user.uid), { links: updatedLinks });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editData.url.trim()) return;
    const updatedLinks = profile.links.map(l => l.id === link.id ? { ...l, ...editData } : l);
    await updateDoc(doc(db, 'users', user.uid), { links: updatedLinks });
    setIsEditing(false);
  };

  const faviconUrl = getFaviconUrl(link.url);

  if (isEditing) {
    return (
      <form onSubmit={handleEditSave} className="item stack">
        <input required autoFocus placeholder="Title" aria-label="Title" value={editData.title} onChange={ev => setEditData({ ...editData, title: ev.target.value })} />
        <input  placeholder="Subtitle (optional)" aria-label="Subtitle (optional)" value={editData.subtitle} onChange={ev => setEditData({ ...editData, subtitle: ev.target.value })} />
        <input type="url" required placeholder="https://..." aria-label="https://..." value={editData.url} onChange={ev => setEditData({ ...editData, url: ev.target.value })} />
        <button type="submit" className="solid">Save</button>
        <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
      </form>
    );
  }

  return (
    <article className="item">
      <div className="top">
        <div className="ico">
          {faviconUrl && !faviconError ? <img src={faviconUrl} alt="" onError={() => setFaviconError(true)} /> : (link.title || '?')[0].toUpperCase()}
          <input type="color" value={link.color} onChange={ev => changeColor(ev.target.value)} title="Change color" />
        </div>
        <div><h3>{link.title}</h3><p>{link.subtitle}</p></div>
      </div>
      <div className="acts">
        <a className="btn solid" style={{ color: '#fff' }} href={link.url} target="_blank" rel="noopener noreferrer">Open</a>
        <button onClick={handleCopy}>{copied ? 'Copied' : 'Copy'}</button>
        <button onClick={togglePin}>{link.pinned ? 'Unpin' : 'Pin'}</button>
        <button onClick={() => setIsEditing(true)}>Edit</button>
        <button onClick={deleteLink}>Delete</button>
      </div>
    </article>
  );
}
