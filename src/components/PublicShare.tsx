import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Share, isWebUrl } from '../lib/share';
import ShareActions from './ShareActions';

export default function PublicShare({ id }: { id: string }) {
  const [share, setShare] = useState<Share | null>(null);
  const [status, setStatus] = useState('Loading…');

  useEffect(() => {
    getDoc(doc(db, 'shares', id))
      .then(snap => snap.exists() ? setShare({ ...(snap.data() as Share), id }) : setStatus('This page no longer exists.'))
      .catch(() => setStatus('Could not open this page. Check your connection and try again.'));
  }, [id]);

  if (!share) return <div className="page narrow"><p>{status}</p></div>;
  return (
    <div className="page narrow">
      <img src="/logo.png" alt="LinkChain" width={200} />
      <h1>{share.title}</h1>
      <ShareActions id={id} title={share.title} />
      {share.links.filter(l => isWebUrl(l.url)).map((l, i) => (
        <div className="box" key={i}>
          <h2><a href={l.url} target="_blank" rel="noopener noreferrer nofollow">{l.title}</a></h2>
          <p>{l.subtitle}</p>
          <small>{new URL(l.url, window.location.origin).hostname}</small>
        </div>
      ))}
    </div>
  );
}
