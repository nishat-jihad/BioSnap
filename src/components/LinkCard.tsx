import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, LinkItem } from '../types';
import { ExternalLink, Pin, Copy, Pencil, Trash2 } from 'lucide-react';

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
      <form
        onSubmit={handleEditSave}
        className="p-4 rounded-2xl space-y-2 h-full"
        style={{ background: '#f0f0f0', boxShadow: '6px 6px 12px #d1d1d1, -6px -6px 12px #ffffff' }}
      >
        <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Editing link</p>
        <input type="text" placeholder="Title" value={editData.title}
          onChange={e => setEditData({ ...editData, title: e.target.value })} className="neu-input text-sm" required autoFocus />
        <input type="text" placeholder="Subtitle (optional)" value={editData.subtitle}
          onChange={e => setEditData({ ...editData, subtitle: e.target.value })} className="neu-input text-sm" />
        <input type="url" placeholder="https://..." value={editData.url}
          onChange={e => setEditData({ ...editData, url: e.target.value })} className="neu-input text-sm" required />
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={() => setIsEditing(false)} className="neu-inline-cancel-btn">CANCEL</button>
          <button type="submit" className="neu-inline-add-btn">SAVE</button>
        </div>
      </form>
    );
  }

  return (
    <div className="link-card">
      <div className="relative">
        <div className="link-card-favicon">
          {faviconUrl && !faviconError ? (
            <img
              src={faviconUrl}
              alt=""
              onError={() => setFaviconError(true)}
              className="w-full h-full rounded-xl object-contain bg-zinc-100 p-2"
            />
          ) : (
            <div className="w-full h-full rounded-xl" style={{ backgroundColor: link.color }} />
          )}
          <input
            type="color"
            value={link.color}
            onChange={e => changeColor(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            title="Change color"
          />
        </div>
        {link.pinned && (
          <div className="link-card-pin-badge" title="Pinned">
            <Pin size={10} className="text-white fill-white" />
          </div>
        )}
      </div>

      <a href={link.url} target="_blank" rel="noopener noreferrer" className="link-card-title-link">
        <h3 className="link-card-title" title={link.title}>{link.title}</h3>
        <ExternalLink size={12} className="link-card-external-icon" />
      </a>
      {link.subtitle && <p className="link-card-subtitle" title={link.subtitle}>{link.subtitle}</p>}

      <div className="link-card-actions">
        <button onClick={handleCopy} className={`link-card-action-btn ${copied ? 'copied' : ''}`} title="Copy link">
          <Copy size={14} />
        </button>
        <button onClick={togglePin} className={`link-card-action-btn ${link.pinned ? 'active' : ''}`} title={link.pinned ? 'Unpin' : 'Pin to top'}>
          <Pin size={14} />
        </button>
        <button onClick={() => setIsEditing(true)} className="link-card-action-btn" title="Edit">
          <Pencil size={14} />
        </button>
        <button onClick={deleteLink} className="link-card-action-btn delete" title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
