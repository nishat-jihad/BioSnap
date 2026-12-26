export default function Privacy({ onContact }: { onContact: () => void }) {
  return (
    <div className="page">
      <div className="intro">
        <div>
          <h1>Privacy policy</h1>
          <p>What LinkChain stores, why, and who else is involved, in plain words. Last updated 26 December 2026.</p>
        </div>
        <svg viewBox="0 0 200 200" role="img" aria-label="A shield protecting a chain link">
          <circle cx="100" cy="100" r="96" fill="#f0f3f8" />
          <path d="M100 32l54 20v42c0 36-22 62-54 76-32-14-54-40-54-76V52z" fill="#800020" />
          <g fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" transform="rotate(-40 100 98)">
            <rect x="62" y="86" width="46" height="24" rx="12" /><rect x="92" y="86" width="46" height="24" rx="12" />
          </g>
        </svg>
      </div>
      <div className="box promise">
        <h2>We never sell your data</h2>
        <p>Your links, notes, playlists and account details are not sold or rented to anyone.</p>
      </div>
      <div className="box">
        <h2>What we store</h2>
        <ul><li>Your name, username and email address</li><li>The links, notes and playlists you add</li><li>Sign-in details, handled by Google Firebase. We never see your password.</li></ul>
      </div>
      <div className="box">
        <h2>Why we store it</h2>
        <p>Only to sign you in and show your saved items on any device you use.</p>
      </div>
      <div className="box">
        <h2>Who can see it</h2>
        <p>Database rules allow each signed-in user to read and change only their own data. Pages you create with “Share page” are different: anyone who has the link can see them until you delete them. As the site owner I can technically access the database to maintain it, and it is not end-to-end encrypted, so please don’t keep passwords or bank details in notes.</p>
      </div>
      <div className="box">
        <h2>Other services we use</h2>
        <ul>
          <li>Google Firebase for sign-in and storage</li>
          <li>Vercel for hosting and visit statistics</li>
          <li>A third-party advertising network, which may use cookies and collect technical details such as your IP address and browser type under its own policy</li>
          <li>Outside services that supply website icons and fonts, which receive the request from your browser</li>
        </ul>
      </div>
      <div className="box">
        <h2>Your choices</h2>
        <p>You can edit or delete any saved item at any time. To have your whole account and its data removed, send a request from your account email.</p><br />
        <button className="solid" onClick={onContact}>Contact us</button>
      </div>
    </div>
  );
}
