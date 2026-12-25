import React, { useState } from 'react';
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
    <article className="item">
      <h3>{note.title}</h3>
      <p>{note.subtitle}</p>
      <p style={{ whiteSpace: 'pre-wrap', marginTop: 10 }}>{note.content}</p>
      <div className="acts">
        <button onClick={handleCopy}>{copied ? 'Copied' : 'Copy'}</button>
        <button onClick={togglePin}>{note.pinned ? 'Unpin' : 'Pin'}</button>
        <button onClick={() => setIsEditing(true)}>Edit</button>
        <button onClick={deleteNote}>Delete</button>
      </div>
    </article>
  );
}
