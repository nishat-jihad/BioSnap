import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';
import { Share, ShareLink, isWebUrl, goTo } from '../lib/share';
import ShareActions from './ShareActions';
import ConfirmDelete from './ConfirmDelete';

const clean = ({ title, subtitle, url }: ShareLink) => ({ title, subtitle: subtitle || '', url });

export default function ShareBuilder({ user, profile }: { user: User; profile: UserProfile }) {
  const fromPlaylist = (id: string) => (profile.links || []).filter(l => l.playlistId === id).map(clean);
  const start = new URLSearchParams(window.location.search).get('playlist') || '';

  const [editId, setEditId] = useState('');
  const [title, setTitle] = useState((profile.playlists || []).find(p => p.id === start)?.name || '');
  const [links, setLinks] = useState<ShareLink[]>(start ? fromPlaylist(start) : []);
  const [outside, setOutside] = useState({ title: '', subtitle: '', url: '' });
  const [search, setSearch] = useState('');
  const [mine, setMine] = useState<Share[]>([]);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState<Share | null>(null);

  useEffect(() => onSnapshot(query(collection(db, 'shares'), where('owner', '==', user.uid)),
    snap => setMine(snap.docs.map(d => ({ ...(d.data() as Share), id: d.id }))),
    () => setError('Could not load your shared pages.')), [user.uid]);

  const add = (more: ShareLink[]) => setLinks(now => [...now, ...more.filter(m => !now.some(l => l.url === m.url))].slice(0, 100));
  const move = (i: number, by: number) => {
    const next = [...links];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setLinks(next);
  };
  const addOutside = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isWebUrl(outside.url)) return setError('The address must start with http:// or https://');
    setError('');
    add([outside]);
    setOutside({ title: '', subtitle: '', url: '' });
  };
  const save = async () => {
    const ref = editId ? doc(db, 'shares', editId) : doc(collection(db, 'shares'));
    try {
      setError('');
      await setDoc(ref, { owner: user.uid, title: title.trim(), links });
      setEditId(ref.id);
      setSaved(ref.id);
    } catch { setError('Could not save the page. Please try again.'); }
  };
  const reset = () => { setEditId(''); setSaved(''); setTitle(''); setLinks([]); };
  const edit = (s: Share) => { setEditId(s.id); setSaved(s.id); setTitle(s.title); setLinks(s.links); window.scrollTo(0, 0); };

  const q = search.toLowerCase();
  const choices = (profile.links || []).filter(l => isWebUrl(l.url) && `${l.title} ${l.url}`.toLowerCase().includes(q));

  return (
    <div className="page narrow">
      <button onClick={() => goTo('/')}>‹ Back to my links</button>
      <h1>{editId ? 'Edit shared page' : 'Make a page to share'}</h1>
      <p>Anyone with the link can see this page. Your notes are never included.</p>

      <div className="box cform">
        <input placeholder="Page title" aria-label="Page title" maxLength={80} value={title} onChange={e => setTitle(e.target.value)} />
        <h2>On this page ({links.length})</h2>
        {links.map((l, i) => (
          <div className="row" key={l.url}>
            <span><b>{l.title}</b><small>{l.url}</small></span>
            <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button aria-label="Move down" disabled={i === links.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button aria-label="Remove" onClick={() => setLinks(links.filter((_, n) => n !== i))}>×</button>
          </div>
        ))}
        {links.length === 0 && <p>Add links from the boxes below.</p>}
        <button className="solid" disabled={!title.trim() || links.length === 0} onClick={save}>{editId ? 'Save changes' : 'Create page'}</button>
        {error && <p className="error">{error}</p>}
        {saved && <><p>Saved. <a href={`/s/${saved}`} target="_blank" rel="noopener">View page</a></p><ShareActions id={saved} title={title} /></>}
        {editId && <button onClick={reset}>Start a new page</button>}
      </div>

      <div className="box cform">
        <h2>Add your saved links</h2>
        <div className="facts">{(profile.playlists || []).map(p => <button key={p.id} onClick={() => add(fromPlaylist(p.id))}>+ {p.name}</button>)}</div>
        <input type="search" placeholder="Search your links" aria-label="Search your links" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="choices">
          {choices.map(l => (
            <div className="row" key={l.id}>
              <span><b>{l.title}</b><small>{l.url}</small></span>
              <button disabled={links.some(x => x.url === l.url)} onClick={() => add([clean(l)])}>{links.some(x => x.url === l.url) ? 'Added' : 'Add'}</button>
            </div>
          ))}
        </div>
      </div>

      <form className="box cform" onSubmit={addOutside}>
        <h2>Add another website</h2>
        <input required placeholder="Website name" aria-label="Website name" value={outside.title} onChange={e => setOutside({ ...outside, title: e.target.value })} />
        <input placeholder="Subtitle (optional)" aria-label="Subtitle" value={outside.subtitle} onChange={e => setOutside({ ...outside, subtitle: e.target.value })} />
        <input type="url" required placeholder="https://..." aria-label="Address" value={outside.url} onChange={e => setOutside({ ...outside, url: e.target.value })} />
        <button type="submit">Add to page</button>
      </form>

      {mine.length > 0 && (
        <div className="box cform">
          <h2>My shared pages</h2>
          {mine.map(s => (
            <div className="row" key={s.id}>
              <span><a href={`/s/${s.id}`} target="_blank" rel="noopener">{s.title}</a><small>{s.links.length} links</small></span>
              <button onClick={() => edit(s)}>Edit</button>
              <button className="del" onClick={() => setRemoving(s)}>Delete</button>
            </div>
          ))}
        </div>
      )}
      {removing && <ConfirmDelete text={`Delete the shared page “${removing.title}”? Its link will stop working.`} onCancel={() => setRemoving(null)}
        onConfirm={async () => { const id = removing.id; setRemoving(null); try { await deleteDoc(doc(db, 'shares', id)); if (id === editId) reset(); } catch { setError('Could not delete the page.'); } }} />}
    </div>
  );
}
