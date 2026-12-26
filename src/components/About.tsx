export default function About({ onContact }: { onContact: () => void }) {
  return (
    <div className="page">
      <div className="intro">
        <div>
          <h1>Hi, I’m Nishat Alam</h1>
          <p>I’m a student and web developer from Cumilla, Bangladesh. I built LinkChain and I look after it myself.</p>
          <div className="facts"><span>Student</span><span>Web developer</span><span>Cumilla, Bangladesh</span></div>
        </div>
        <img className="portrait" src="/nishat.jpg" alt="Nishat Alam" />
      </div>
      <div className="box">
        <h2>Why I built LinkChain</h2>
        <p>Useful websites are easy to find once and hard to find again. They get buried in chats, browser tabs and history. LinkChain gives them one simple home, with a short note on why you saved each one.</p>
      </div>
      <div className="two">
        <div className="box">
          <h2>What you can do</h2>
          <ul><li>Save links with a title and subtitle</li><li>Group them into playlists</li><li>Pin, edit, copy and search</li><li>Keep notes beside your links</li></ul>
        </div>
        <div className="box">
          <h2>What I care about</h2>
          <ul><li>Simple enough to use without a guide</li><li>Comfortable on both phone and computer</li><li>Free to use</li><li>Honest about how your data is handled</li></ul>
        </div>
      </div>
      <div className="box">
        <h2>Have an idea or found a bug?</h2>
        <p>Your feedback decides what gets improved next.</p><br />
        <button className="solid" onClick={onContact}>Contact me</button>
      </div>
    </div>
  );
}
