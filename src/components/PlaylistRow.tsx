import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Playlist, LinkItem, UserProfile } from '../types';
import LinkCard from './LinkCard';

interface PlaylistRowProps {
  playlist: Playlist;
  links: LinkItem[];
  user: User;
  profile: UserProfile;
}

export default function PlaylistRow({ playlist, links, user, profile }: PlaylistRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [inlineLink, setInlineLink] = useState({ title: '', url: '' });

  const handleInlineAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineLink.url) return;

    const newLink: LinkItem = {
      id: crypto.randomUUID(),
      title: inlineLink.title || 'Untitled',
      url: inlineLink.url,
      color: '#18181b',
      pinned: false,
      playlistId: playlist.id
    };

    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, {
      links: [...profile.links, newLink]
    });

    setInlineLink({ title: '', url: '' });
    setIsAdding(false);
    setIsOpen(true);
  };

  const deletePlaylist = async () => {
    const newPlaylists = profile.playlists.filter(p => p.id !== playlist.id);
    const newLinks = profile.links.map(l => l.playlistId === playlist.id ? { ...l, playlistId: undefined } : l);
    await updateDoc(doc(db, 'users', user.uid), {
      playlists: newPlaylists,
      links: newLinks
    });
  };

  return (
    <div className="group">
      <div className="bar">
        <h2>{playlist.name} ({links.length})</h2>
        <button onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>{isOpen ? 'Close' : 'Open'}</button>
        <button onClick={() => setIsAdding(!isAdding)}>Add link</button>
        <button onClick={deletePlaylist}>Delete playlist</button>
      </div>
      {isAdding && (
        <form onSubmit={handleInlineAdd} className="item stack">
          <input placeholder="Title" aria-label="Title" value={inlineLink.title} onChange={e => setInlineLink({ ...inlineLink, title: e.target.value })} />
          <input type="url" required placeholder="https://..." aria-label="Address" value={inlineLink.url} onChange={e => setInlineLink({ ...inlineLink, url: e.target.value })} />
          <button type="submit" className="solid">Save link</button>
        </form>
      )}
      {isOpen && <div className="grid">{links.map(l => <LinkCard key={l.id} link={l} user={user} profile={profile} />)}{links.length === 0 && <p>This playlist is empty.</p>}</div>}
    </div>
  );
}
