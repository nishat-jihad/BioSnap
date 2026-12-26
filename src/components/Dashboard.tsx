import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, LinkItem, Playlist, NoteItem } from '../types';
import LinkCard from './LinkCard';
import { goTo } from '../lib/share';
import NoteRow from './NoteRow';
import PlaylistRow from './PlaylistRow';

const LINKS_PER_PAGE = 9;

export default function Dashboard({ user, profile }: { user: User; profile: UserProfile }) {
  const [activeForm, setActiveForm] = useState<'link' | 'playlist' | 'note' | null>(null);
  const [newLink, setNewLink] = useState({ title: '', subtitle: '', url: '' });
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newNote, setNewNote] = useState({ title: '', subtitle: '', content: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [filter, setFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState<{ msg: string; type: 'info' | 'success' } | null>(null);

  const [isPhone, setIsPhone] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 700px)');
    const update = () => setIsPhone(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const showToast = (msg: string, type: 'info' | 'success' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 150);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLink.url) return;
    const link: LinkItem = { id: crypto.randomUUID(), ...newLink, color: '#18181b', pinned: false };
    const allNewLinks = [...(profile.links || []), link];
    await updateDoc(doc(db, 'users', user.uid), { links: allNewLinks });

    const nonPlaylistLinks = allNewLinks.filter(l => !l.playlistId);
    const newLinkPage = Math.ceil(nonPlaylistLinks.length / LINKS_PER_PAGE);
    if (newLinkPage !== currentPage) {
      showToast(`Link saved! It's on page ${newLinkPage} →`, 'info');
    } else {
      showToast('Link saved!', 'success');
    }

    setNewLink({ title: '', subtitle: '', url: '' });
    setActiveForm(null);
  };

  const handleAddPlaylist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const playlist: Playlist = { id: crypto.randomUUID(), name: newPlaylistName.trim() };
    await updateDoc(doc(db, 'users', user.uid), { playlists: [...(profile.playlists || []), playlist] });
    showToast('Playlist created!', 'success');
    setNewPlaylistName('');
    setActiveForm(null);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.title.trim() || !newNote.content.trim()) return;
    const note: NoteItem = {
      id: crypto.randomUUID(),
      title: newNote.title.trim(),
      subtitle: newNote.subtitle.trim(),
      content: newNote.content.trim(),
      pinned: false,
      createdAt: Date.now(),
    };
    const allNotes = [...(profile.notes || []), note];
    await updateDoc(doc(db, 'users', user.uid), { notes: allNotes });
    showToast('Note saved!', 'success');
    setNewNote({ title: '', subtitle: '', content: '' });
    setActiveForm(null);
  };

  const allNotes = [...(profile.notes || [])].sort((a, b) =>
    a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1
  );

  const allLinks = [...(profile.links || [])].sort((a, b) =>
    a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1
  );
  const isSearching = searchQuery.trim().length > 0;

  const searchResults = isSearching
    ? allLinks.map(link => {
        const q = searchQuery.toLowerCase();
        let score = 0;
        if (link.title?.toLowerCase().includes(q)) score = 3;
        else if (link.subtitle?.toLowerCase().includes(q)) score = 2;
        else if (link.url?.toLowerCase().includes(q)) score = 1;
        return { link, score };
      }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).map(x => x.link)
    : [];

  const displayLinks = allLinks.filter(l => !l.playlistId);
  const totalPages = Math.max(1, Math.ceil(displayLinks.length / LINKS_PER_PAGE));
  const pagedLinks = displayLinks.slice((currentPage - 1) * LINKS_PER_PAGE, currentPage * LINKS_PER_PAGE);

  // Phone shows at most 9 numbers; PC shows all of them
  const all = Array.from({ length: totalPages }, (_, i) => i + 1);
  let pageNumbers = all;
  if (isPhone && totalPages > 9) {
    if (currentPage <= 5) pageNumbers = [...all.slice(0, 8), totalPages];
    else if (currentPage >= totalPages - 4) pageNumbers = [1, ...all.slice(-8)];
    else pageNumbers = [1, ...all.slice(currentPage - 4, currentPage + 2), totalPages];
  }

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const handleDragStart = (id: string) => setDraggedId(id);
  const handleDragOver = (e: React.DragEvent, id: string) => { e.preventDefault(); setDragOverId(id); };
  const handleDrop = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) { setDraggedId(null); setDragOverId(null); return; }
    const links = [...(profile.links || [])];
    const from = links.findIndex(l => l.id === draggedId);
    const to = links.findIndex(l => l.id === targetId);
    const [moved] = links.splice(from, 1);
    links.splice(to, 0, moved);
    await updateDoc(doc(db, 'users', user.uid), { links });
    setDraggedId(null); setDragOverId(null);
  };
  const handleDragEnd = () => { setDraggedId(null); setDragOverId(null); };

  const q = searchQuery.trim().toLowerCase();
  const notes = allNotes.filter(n => `${n.title} ${n.subtitle} ${n.content}`.toLowerCase().includes(q));
  const playlists = (profile.playlists || []).filter(p => !q || p.name.toLowerCase().includes(q));
  const show = (name: string) => filter === 'All' || filter === name;

  return (
    <div className="wrap dash">
      {toast && <div className="toast" role="status">{toast.msg}</div>}
      <div className="bar">
        <h2>My links and notes</h2>
        <button className="solid" onClick={() => setActiveForm('link')}>Add link</button>
        <button onClick={() => setActiveForm('note')}>Add note</button>
        <button onClick={() => setActiveForm('playlist')}>New playlist</button>
        <button className="line" onClick={() => goTo('/share')}>Share page</button>
      </div>
      <p>Everything you have saved is here. Add something new, filter by type, or search to jump straight to it.</p><br />
      <input type="search" placeholder="Search by title, subtitle or address" aria-label="Search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
      <div className="bar">
        {['All', 'Links', 'Notes', 'Playlists'].map(n => <button key={n} className={filter === n ? 'on-tab' : ''} onClick={() => setFilter(n)}>{n}</button>)}
      </div>

      {activeForm === 'link' && (
        <div className="overlay"><form className="modal" onSubmit={handleAddLink}>
          <h2>New link</h2>
          <input required autoFocus placeholder="Title" aria-label="Title" value={newLink.title} onChange={e => setNewLink({ ...newLink, title: e.target.value })} />
          <input  placeholder="Subtitle (optional)" aria-label="Subtitle (optional)" value={newLink.subtitle} onChange={e => setNewLink({ ...newLink, subtitle: e.target.value })} />
          <input type="url" required placeholder="https://..." aria-label="https://..." value={newLink.url} onChange={e => setNewLink({ ...newLink, url: e.target.value })} />
          <button type="submit" className="solid">Save link</button><button type="button" onClick={() => setActiveForm(null)}>Cancel</button>
        </form></div>
      )}
      {activeForm === 'playlist' && (
        <div className="overlay"><form className="modal" onSubmit={handleAddPlaylist}>
          <h2>New playlist</h2>
          <input required autoFocus placeholder="Playlist name" aria-label="Playlist name" value={newPlaylistName} onChange={e => setNewPlaylistName(e.target.value)} />
          <button type="submit" className="solid">Create</button><button type="button" onClick={() => setActiveForm(null)}>Cancel</button>
        </form></div>
      )}
      {activeForm === 'note' && (
        <div className="overlay"><form className="modal" onSubmit={handleAddNote}>
          <h2>New note</h2>
          <input required autoFocus placeholder="Title" aria-label="Title" value={newNote.title} onChange={e => setNewNote({ ...newNote, title: e.target.value })} />
          <input  placeholder="Subtitle (optional)" aria-label="Subtitle (optional)" value={newNote.subtitle} onChange={e => setNewNote({ ...newNote, subtitle: e.target.value })} />
          <textarea required rows={4} placeholder="Write your note here..." aria-label="Note" value={newNote.content} onChange={e => setNewNote({ ...newNote, content: e.target.value })} />
          <button type="submit" className="solid">Save note</button><button type="button" onClick={() => setActiveForm(null)}>Cancel</button>
        </form></div>
      )}

      {show('Links') && (isSearching ? (
        <div className="grid">
          {searchResults.map(link => <LinkCard key={link.id} link={link} user={user} profile={profile} />)}
          {searchResults.length === 0 && <p>No links found.</p>}
        </div>
      ) : (
        <>
          <div className="grid">
            {pagedLinks.map(link => (
              <div key={link.id} draggable onDragStart={() => handleDragStart(link.id)} onDragOver={e => handleDragOver(e, link.id)}
                onDrop={() => handleDrop(link.id)} onDragEnd={handleDragEnd} className={dragOverId === link.id || draggedId === link.id ? 'stack dragover' : 'stack'}>
                <LinkCard link={link} user={user} profile={profile} />
              </div>
            ))}
          </div>
          {displayLinks.length === 0 && <p>No links yet. Press “Add link” to save your first one.</p>}
          {totalPages > 1 && (
            <nav className="pager" aria-label="Pages">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} aria-label="Previous page">‹</button>
              {pageNumbers.map((n, i) => <React.Fragment key={n}>{i > 0 && n - pageNumbers[i - 1] > 1 && <span>…</span>}<button className={currentPage === n ? 'on-tab' : ''} onClick={() => setCurrentPage(n)}>{n}</button></React.Fragment>)}
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} aria-label="Next page">›</button>
            </nav>
          )}
        </>
      ))}

      {show('Playlists') && playlists.length > 0 && <div className="group"><h2>My playlists</h2></div>}
      {show('Playlists') && playlists.map(p => (
        <PlaylistRow key={p.id} playlist={p} links={(profile.links || []).filter(l => l.playlistId === p.id)} user={user} profile={profile} />
      ))}

      {show('Notes') && notes.length > 0 && (
        <div className="group"><h2>My notes</h2>
          <div className="grid">{notes.map(n => <NoteRow key={n.id} note={n} user={user} profile={profile} />)}</div>
        </div>
      )}
      {showBackToTop && <button className="totop" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Top</button>}
    </div>
  );
}
