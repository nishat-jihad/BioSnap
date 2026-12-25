
interface AboutMeProps {
  onClose: () => void;
}

export default function AboutMe({ onClose }: AboutMeProps) {
  const features: string[] = [
    'Save links with titles and subtitles for clarity.',
    'Automatically display site favicons.',
    'Edit, delete, or pin important links.',
    'Organize multiple sites under categories or playlists.',
    'Copy site URLs quickly for sharing or reference.',
    'Search saved links for fast access.',
  ];

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
          <h1>
            About Me
          </h1>

          <div>
            <h2>
              Introduction
            </h2>
            <p>
              Hi, I am Nishat Alam, a student and a dedicated coder. I have a passion for
              creating simple, practical tools that help people manage their digital life more
              efficiently.
            </p>
          </div>

          <div>
            <h2>
              About the Website
            </h2>
            <p>
              I created LinkChain, a lightweight link organizer designed to solve the common problem
              of losing track of important websites. Many users visit multiple websites daily, and
              finding them later can be frustrating. LinkChain provides a central place to save,
              organize, and access your links quickly and easily.
            </p>
          </div>

          <div>
            <h2>
              Key Features
            </h2>
            <ul style={{ paddingLeft: 20 }}>
              {features.map((feature, i) => (
                <li key={i}>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2>
              Privacy and Security
            </h2>
            <p>
              All user data remains private. No information is collected or shared, ensuring
              100% secure and worry-free use.
            </p>
          </div>

          <div>
            <h2>
              Contact
            </h2>
            <p>
              For feedback, suggestions, or inquiries, you can reach me at alamnishat456@gmail.com
            </p>
          </div>

        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
