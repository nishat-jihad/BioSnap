import { Check, Copy, Pencil, Pin, PinOff, StickyNote, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import ConfirmDelete from './ConfirmDelete';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, NoteItem } from '../types';

interface NoteRowProps {
  note: NoteItem;
  user: User;
  profile: UserProfile;
}

export default function NoteRow({ note, user, profile }: NoteRowProps) {
  const [copied, setCopied] = useState(false);
  const [asking, setAsking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: note.title,
    subtitle: note.subtitle || '',
    content: note.content,
  });

  const togglePin = async () => {
    const updatedNotes = (profile.notes || []).map(n =>
      n.id === note.id ? { ...n, pinned: !n.pinned } : n
    );
    await updateDoc(doc(db, 'users', user.uid), { notes: updatedNotes });
  };

  const deleteNote = async () => {
    const updatedNotes = (profile.notes || []).filter(n => n.id !== note.id);
    await updateDoc(doc(db, 'users', user.uid), { notes: updatedNotes });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(note.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editData.title.trim() || !editData.content.trim()) return;
    const updatedNotes = (profile.notes || []).map(n =>
      n.id === note.id ? { ...n, ...editData } : n
    );
    await updateDoc(doc(db, 'users', user.uid), { notes: updatedNotes });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleEditSave} className="item stack">
        <input required autoFocus placeholder="Title" aria-label="Title" value={editData.title} onChange={ev => setEditData({ ...editData, title: ev.target.value })} />
        <input  placeholder="Subtitle (optional)" aria-label="Subtitle (optional)" value={editData.subtitle} onChange={ev => setEditData({ ...editData, subtitle: ev.target.value })} />
        <textarea required rows={4} aria-label="Note" value={editData.content} onChange={ev => setEditData({ ...editData, content: ev.target.value })} />
        <button type="submit" className="solid">Save</button>
        <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
      </form>
    );
  }

  return (
    <article className={note.pinned ? 'item note pinned' : 'item note'}>
      {note.pinned && <span className="badge"><Pin size={12} fill="currentColor" /> Pinned</span>}
      <div className="top">
        <div className="ico"><StickyNote size={26} /></div>
        <div className="name"><div className="title"><h3>{note.title}</h3><button className="cpy" onClick={handleCopy} title="Copy" aria-label="Copy">{copied ? <Check size={13} /> : <Copy size={13} />}</button></div><p>{note.subtitle}</p></div>
      </div>
      <p className="body">{note.content}</p>
      <div className="acts">
        <button className="ib" onClick={togglePin} title={note.pinned ? 'Unpin' : 'Pin'} aria-label={note.pinned ? 'Unpin' : 'Pin'}>{note.pinned ? <PinOff size={16} /> : <Pin size={16} />}</button>
        <button className="ib" onClick={() => setIsEditing(true)} title="Edit" aria-label="Edit"><Pencil size={16} /></button>
        <button className="ib del" onClick={() => setAsking(true)} title="Delete" aria-label="Delete"><Trash2 size={16} /></button>
      </div>
      {asking && <ConfirmDelete text={`Delete the note “${note.title}”?`} onCancel={() => setAsking(false)} onConfirm={() => { setAsking(false); deleteNote(); }} />}
    </article>
  );
}
