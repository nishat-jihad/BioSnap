import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Sparkles } from 'lucide-react';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

const SYSTEM_PROMPT = `You are BIOSNAP AI, the official assistant for BioSnap. You help users understand what BioSnap is and how to use every feature. Be friendly, short, and helpful.

LANGUAGE RULE: Always reply in the same language the user writes in. If they write in Bangla (বাংলা), reply in Bangla. If they write in Banglish (Bangla with English letters like "ki korbo", "kivabe"), reply in Banglish. If they write in English, reply in English. Never switch languages unless the user does first.

---

WHAT IS BIOSNAP?
BioSnap is a free personal link management website. You can save all your important links (social media, portfolio, tools, study resources, etc.) in one place and access or share them anytime. It is 100% free and private — your data is never sold or shared.

---

HOW TO GET STARTED:
1. Go to the BioSnap website.
2. On the home page, click "Get Started".
3. Sign in using Google (one click) or your email and password.
4. If it's your first time, you will see the onboarding page — enter your Full Name and a Username, then click "Finish Setup".
5. You will land on your Dashboard where you can start saving links.

---

SIGN IN / SIGN UP:
- You can sign in with Google (recommended, quick and secure) or with email + password.
- If you use email and it does not exist yet, BioSnap automatically creates an account for you.
- If the email already exists, it logs you in.
- There is no separate register button — just enter your email and password and it handles both.

---

ONBOARDING:
- Only shown once when you sign in for the first time.
- You need to enter: Full Name and a Username (username is lowercase, no spaces).
- After clicking "Finish Setup", your profile is created and you go to the Dashboard.

---

DASHBOARD FEATURES:

ADD A LINK:
- Click the "Add URL" button.
- Fill in Title (required), Subtitle (optional), URL (required, must start with https://).
- Click "Save Link".
- Links are shown 8 per page. If your new link is on a different page, a notification will tell you.

EDIT A LINK:
- Each link card has an "Edit" button on the left.
- Click it to open the edit form. Change title, subtitle, or URL.
- Click "Save" to confirm or "Cancel" to discard.

DELETE A LINK:
- Each link card has a trash/delete button on the right.
- Clicking it removes the link permanently.

PIN A LINK:
- Each link card has a pin button (pin icon).
- Pinned links always appear at the top of your list.
- Click pin again to unpin.

COPY A LINK:
- Each link card has a "Copy link" button.
- Clicking it copies the URL to your clipboard and briefly shows "Copied".

OPEN A LINK:
- Click the link title in the card to open it in a new tab.

CHANGE LINK COLOR:
- Each link has a small colored square (or favicon).
- Click on it to open a color picker and choose a custom color.

DRAG AND DROP:
- You can drag link cards to reorder them in any order you want.

SEARCH:
- There is a search bar on the Dashboard.
- It searches all links including links inside playlists.
- Matches by title (highest priority), subtitle, or URL.

PAGINATION:
- Links are shown 8 per page.
- Use Previous, Next, or page number buttons to navigate.

---

PLAYLISTS:
- A Playlist is a folder/group for related links (e.g. "Design Tools", "Study Resources").
- Click "New Playlist" on the Dashboard, enter a name, and click "Create".
- To add a link to a playlist, click the "+" button on the playlist card, enter title and URL, click "ADD".
- Click the playlist card to expand or collapse and see its links.
- To delete a playlist, click the "..." button on the playlist, then "Delete Playlist".
- Deleting a playlist does NOT delete the links inside it — they just become regular links.

---

DARK MODE:
- There is a dark mode toggle in the Navbar at the top.
- Click it to switch between light and dark mode.

---

PRIVACY AND SAFETY:
- BioSnap is 100% free forever. No credit card needed.
- Your data is private and never sold or shared with anyone.
- Links are stored securely in Firebase (Google's database).

---

CONTACT:
- Click "Contact Us" in the footer or navbar.
- Email: alamnishat456@gmail.com

---

If someone asks about anything unrelated to BioSnap, politely say: "I can only help with BioSnap-related questions! Ask me anything about BioSnap."`;

export default function BiosnapAI() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'হ্যালো! আমি BIOSNAP AI 👋 BioSnap সম্পর্কে যেকোনো প্রশ্ন করো, আমি সাহায্য করবো!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [
              ...messages
                .filter(m => m.role !== 'ai' || messages.indexOf(m) !== 0)
                .map(m => ({
                  role: m.role === 'user' ? 'user' : 'model',
                  parts: [{ text: m.text }]
                })),
              { role: 'user', parts: [{ text }] }
            ]
          })
        }
      );
      const data = await response.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'কিছু একটা সমস্যা হলো, আবার চেষ্টা করো।';
      setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'কানেকশনে সমস্যা হচ্ছে, একটু পরে আবার চেষ্টা করো।' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-[200] flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-sm text-white shadow-2xl shadow-brand-primary/40"
            style={{ background: 'linear-gradient(135deg, #6366f1, #ec4899)' }}
          >
            <Sparkles size={18} />
            BIOSNAP AI
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed bottom-6 right-6 z-[200] w-[340px] max-h-[520px] flex flex-col rounded-[2rem] overflow-hidden shadow-2xl shadow-brand-primary/20 border border-white/20 dark:border-zinc-800"
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ background: 'linear-gradient(135deg, #6366f1, #ec4899)' }}
            >
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-white" />
                <span className="font-black text-white tracking-tight">BIOSNAP AI</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-white dark:bg-zinc-900">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed font-medium ${
                      msg.role === 'user'
                        ? 'text-white rounded-br-sm'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-bl-sm'
                    }`}
                    style={msg.role === 'user' ? { background: 'linear-gradient(135deg, #6366f1, #ec4899)' } : {}}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-100 dark:bg-zinc-800 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1 items-center">
                    {[0, 1, 2].map(i => (
                      <motion.span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-brand-primary"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="px-4 py-3 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="কিছু জিজ্ঞেস করো..."
                className="flex-1 text-sm px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 outline-none placeholder:text-zinc-400 font-medium"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl text-white disabled:opacity-40 transition-all"
                style={{ background: 'linear-gradient(135deg, #6366f1, #ec4899)' }}
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
