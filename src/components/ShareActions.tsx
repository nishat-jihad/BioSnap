import { useState } from 'react';
import { shareUrl } from '../lib/share';

export default function ShareActions({ id, title }: { id: string; title: string }) {
  const [label, setLabel] = useState('Copy link');
  const url = shareUrl(id);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setLabel('Copied'); }
    catch { setLabel('Copy from the address bar'); }
    setTimeout(() => setLabel('Copy link'), 2000);
  };
  const share = () => navigator.share ? navigator.share({ title, url }).catch(() => {}) : copy();
  return (
    <div className="bar">
      <button type="button" className="solid" onClick={share}>Share</button>
      <button type="button" onClick={copy}>{label}</button>
    </div>
  );
}
