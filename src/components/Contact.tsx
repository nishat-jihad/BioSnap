import React, { useState } from 'react';

const EMAIL = 'alamnishat456@gmail.com';

export default function Contact() {
  const [topic, setTopic] = useState('Question');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${message}\n\nFrom: ${name}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`LinkChain: ${topic}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="page">
      <h1>Contact</h1>
      <p>Questions, bug reports and account requests all reach me directly.</p>
      <div className="two">
        <form className="box cform" onSubmit={send}>
          <h2>Write a message</h2>
          <select aria-label="Topic" value={topic} onChange={e => setTopic(e.target.value)}>
            <option>Question</option><option>Bug report</option><option>Feature idea</option><option>Account or data removal</option>
          </select>
          <input required placeholder="Your name" aria-label="Your name" value={name} onChange={e => setName(e.target.value)} />
          <textarea required rows={6} placeholder="How can I help?" aria-label="Message" value={message} onChange={e => setMessage(e.target.value)} />
          <button type="submit" className="solid">Open in email app</button>
          <p>Your email app opens with the message filled in. Press send there.</p>
        </form>
        <div>
          <div className="box"><h2>Email</h2><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
          <div className="box"><h2>GitHub</h2><a href="https://github.com/nishat-jihad" target="_blank" rel="noopener noreferrer">github.com/nishat-jihad</a></div>
          <div className="box"><h2>Based in</h2><p>Cumilla, Bangladesh</p></div>
          <div className="box"><h2>Reporting a bug?</h2><p>Mention your device, your browser and what you were doing when it happened.</p></div>
        </div>
      </div>
    </div>
  );
}
