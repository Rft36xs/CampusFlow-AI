import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const BASE_URL = "https://" + "crispy-adventure-gg7jjqvqwvp299gp-8080.app.github.dev";
const NOTICE_API_URL = `${BASE_URL}/api/notices`;
const AI_API_URL = `${BASE_URL}/api/ai/ask`;

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState('');

  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [filterCategory, setFilterCategory] = useState('All');
  const [loadingNotice, setLoadingNotice] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [aiMode, setAiMode] = useState('explain');
  const [aiReply, setAiReply] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await fetch(NOTICE_API_URL);
      const data = await res.json();
      setNotices(data);
    } catch (err) {
      console.error("Error fetching notices:", err);
    }
  };

  const handleAdminToggle = (e) => {
    e.preventDefault();
    if (pin === '1234') {
      setIsAdmin(true);
      setShowPinInput(false);
      setPin('');
    } else {
      alert('Galat Admin PIN! (Hint: 1234)');
    }
  };

  const handleAddNotice = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setLoadingNotice(true);
    try {
      const res = await fetch(NOTICE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category })
      });
      if (res.ok) {
        setTitle('');
        setDescription('');
        setCategory('General');
        fetchNotices();
      }
    } catch (err) {
      console.error("Error adding notice:", err);
    } finally {
      setLoadingNotice(false);
    }
  };

  const handleDeleteNotice = async (id) => {
    try {
      const res = await fetch(`${NOTICE_API_URL}/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setNotices(notices.filter((notice) => notice.id !== id));
      }
    } catch (err) {
      console.error("Error deleting notice:", err);
    }
  };

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    let finalPrompt = prompt;
    if (aiMode === 'mcq') {
      finalPrompt = `Generate 5 multiple-choice practice questions (with answers at the end) on the topic: ${prompt}`;
    } else if (aiMode === 'summary') {
      finalPrompt = `Provide a quick exam-revision cheat sheet and summary in bullet points for: ${prompt}`;
    }

    setLoadingAi(true);
    setAiReply('');
    try {
      const res = await fetch(AI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt })
      });
      const data = await res.json();
      setAiReply(data.reply);
    } catch (err) {
      setAiReply("Server se connect nahi ho paaya. Backend check karein.");
    } finally {
      setLoadingAi(false);
    }
  };

  const filteredNotices = filterCategory === 'All'
    ? notices
    : notices.filter((n) => (n.category || 'General') === filterCategory);

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-blue-700">🎓 CampusFlow AI</h1>
            <p className="text-slate-500 text-xs">Smart Campus Notice Board & AI Study Hub</p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
              {isAdmin ? '🛡️ Admin Mode' : '🎒 Student Mode'}
            </span>

            {isAdmin ? (
              <button
                onClick={() => setIsAdmin(false)}
                className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-lg font-medium transition"
              >
                Logout Admin
              </button>
            ) : (
              <button
                onClick={() => setShowPinInput(!showPinInput)}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-medium transition"
              >
                Admin Login
              </button>
            )}
          </div>

          {showPinInput && !isAdmin && (
            <form onSubmit={handleAdminToggle} className="w-full flex justify-end gap-2 pt-2 border-t border-slate-100">
              <input
                type="password"
                placeholder="Enter Admin PIN (1234)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="p-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium">
                Unlock
              </button>
            </form>
          )}
        </header>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-purple-600">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <h2 className="text-xl font-bold text-purple-700">🤖 AI Study Assistant</h2>
            <div className="flex gap-1.5">
              {[
                { id: 'explain', label: '📖 Explain' },
                { id: 'mcq', label: '📝 5 MCQs' },
                { id: 'summary', label: '⚡ Quick Notes' }
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setAiMode(mode.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    aiMode === mode.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAskAi} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder={
                aiMode === 'mcq'
                  ? "Topic likhein (e.g., Operating System Deadlock)..."
                  : aiMode === 'summary'
                  ? "Revision topic likhein (e.g., SQL Joins)..."
                  : "Apna doubt poochein (e.g., Explain Computer Networks)..."
              }
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={loadingAi}
              className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
            >
              {loadingAi ? 'Generating...' : 'Ask AI'}
            </button>
          </form>

          {aiReply && (
            <div className="mt-4 p-5 bg-purple-50/70 border border-purple-200 rounded-xl text-slate-800 text-sm leading-relaxed space-y-2">
              <ReactMarkdown
                components={{
                  h3: ({node, ...props}) => <h3 className="text-base font-bold text-purple-900 mt-3 mb-1" {...props} />,
                  strong: ({node, ...props}) => <strong className="font-semibold text-slate-900" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1" {...props} />,
                }}
              >
                {aiReply}
              </ReactMarkdown>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-blue-600">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-xl font-bold text-slate-800">📢 Campus Notice Board</h2>
            <div className="flex gap-1.5 flex-wrap">
              {['All', 'General', 'Exam', 'Event', 'Urgent'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    filterCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {isAdmin && (
            <form onSubmit={handleAddNotice} className="mb-6 space-y-3 bg-amber-50/60 p-4 rounded-xl border border-amber-200">
              <div className="text-xs font-bold text-amber-800">🛡️ Admin Notice Publisher</div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Notice Title (e.g., Mid-Sem Exam Dates)"
                  value={title}

cat << 'EOF' > /workspaces/CampusFlow-AI/frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const BASE_URL = "https://" + "crispy-adventure-gg7jjqvqwvp299gp-8080.app.github.dev";
const NOTICE_API_URL = `${BASE_URL}/api/notices`;
const AI_API_URL = `${BASE_URL}/api/ai/ask`;

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState('');
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [filterCategory, setFilterCategory] = useState('All');
  const [loadingNotice, setLoadingNotice] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [aiMode, setAiMode] = useState('explain');
  const [aiReply, setAiReply] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => { fetchNotices(); }, []);

  const fetchNotices = async () => {
    try {
      const res = await fetch(NOTICE_API_URL);
      setNotices(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleAdminToggle = (e) => {
    e.preventDefault();
    if (pin === '1234') { setIsAdmin(true); setShowPinInput(false); setPin(''); }
    else { alert('Galat Admin PIN! (Hint: 1234)'); }
  };

  const handleAddNotice = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setLoadingNotice(true);
    try {
      const res = await fetch(NOTICE_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category })
      });
      if (res.ok) { setTitle(''); setDescription(''); setCategory('General'); fetchNotices(); }
    } finally { setLoadingNotice(false); }
  };

  const handleDeleteNotice = async (id) => {
    const res = await fetch(`${NOTICE_API_URL}/${id}`, { method: 'DELETE' });
    if (res.ok) setNotices(notices.filter((n) => n.id !== id));
  };

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    let finalPrompt = prompt;
    if (aiMode === 'mcq') finalPrompt = `Generate 5 multiple-choice practice questions with answers on: ${prompt}`;
    if (aiMode === 'summary') finalPrompt = `Give a quick exam-revision bullet-point summary for: ${prompt}`;
    setLoadingAi(true);
    setAiReply('');
    try {
      const res = await fetch(AI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt })
      });
      const data = await res.json();
      setAiReply(data.reply);
    } catch { setAiReply("Server error."); }
    finally { setLoadingAi(false); }
  };

  const filteredNotices = filterCategory === 'All' ? notices : notices.filter((n) => (n.category || 'General') === filterCategory);
  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-blue-700">🎓 CampusFlow AI</h1>
            <p className="text-slate-500 text-xs">Smart Campus Notice Board & AI Study Hub</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
              {isAdmin ? '🛡️ Admin Mode' : '🎒 Student Mode'}
            </span>
            {isAdmin ? (
              <button onClick={() => setIsAdmin(false)} className="text-xs bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-lg font-medium">Logout</button>
            ) : (
              <button onClick={() => setShowPinInput(!showPinInput)} className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-medium">Admin Login</button>
            )}
          </div>
          {showPinInput && !isAdmin && (
            <form onSubmit={handleAdminToggle} className="w-full flex justify-end gap-2 pt-2 border-t border-slate-100">
              <input type="password" placeholder="PIN (1234)" value={pin} onChange={(e) => setPin(e.target.value)} className="p-1.5 text-sm border rounded-lg" />
              <button type="submit" className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium">Unlock</button>
            </form>
          )}
        </header>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-purple-600">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <h2 className="text-xl font-bold text-purple-700">🤖 AI Study Assistant</h2>
            <div className="flex gap-1.5">
              {[{ id: 'explain', label: '📖 Explain' }, { id: 'mcq', label: '📝 5 MCQs' }, { id: 'summary', label: '⚡ Quick Notes' }].map((m) => (
                <button key={m.id} type="button" onClick={() => setAiMode(m.id)} className={`px-3 py-1 rounded-full text-xs font-medium ${aiMode === m.id ? 'bg-purple-600 text-white' : 'bg-purple-50 text-purple-700'}`}>{m.label}</button>
              ))}
            </div>
          </div>
          <form onSubmit={handleAskAi} className="flex flex-col sm:flex-row gap-2">
            <input type="text" placeholder="Apna doubt ya topic likhein..." value={prompt} onChange={(e) => setPrompt(e.target.value)} className="flex-1 p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <button type="submit" disabled={loadingAi} className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50">{loadingAi ? 'Generating...' : 'Ask AI'}</button>
          </form>
          {aiReply && (
            <div className="mt-4 p-5 bg-purple-50/70 border border-purple-200 rounded-xl text-slate-800 text-sm leading-relaxed space-y-2">
              <ReactMarkdown components={{ h3: ({node, ...props}) => <h3 className="text-base font-bold text-purple-900 mt-3 mb-1" {...props} />, strong: ({node, ...props}) => <strong className="font-semibold text-slate-900" {...props} />, ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1" {...props} />, ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1" {...props} /> }}>{aiReply}</ReactMarkdown>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-blue-600">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-xl font-bold text-slate-800">📢 Campus Notice Board</h2>
            <div className="flex gap-1.5 flex-wrap">
              {['All', 'General', 'Exam', 'Event', 'Urgent'].map((cat) => (
                <button key={cat} onClick={() => setFilterCategory(cat)} className={`px-3 py-1 rounded-full text-xs font-medium ${filterCategory === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{cat}</button>
              ))}
            </div>
          </div>

          {isAdmin && (
            <form onSubmit={handleAddNotice} className="mb-6 space-y-3 bg-amber-50/60 p-4 rounded-xl border border-amber-200">
              <div className="text-xs font-bold text-amber-800">🛡️ Admin Notice Publisher</div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input type="text" placeholder="Notice Title" value={title} onChange={(e) => setTitle(e.target.value)} className="flex-1 p-2.5 border rounded-lg bg-white" />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="p-2.5 border rounded-lg bg-white">
                  <option value="General">General</option><option value="Exam">Exam</option><option value="Event">Event</option><option value="Urgent">Urgent</option>
                </select>
              </div>
              <textarea placeholder="Notice Description..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2.5 border rounded-lg bg-white" rows="2" />
              <button type="submit" disabled={loadingNotice} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium">{loadingNotice ? 'Posting...' : '+ Post Notice'}</button>
            </form>
          )}

          <div className="space-y-3">
            {filteredNotices.length === 0 ? <p className="text-slate-500 text-center py-6 text-sm">Is category mein abhi koi notice nahi hai.</p> : filteredNotices.map((notice) => (
              <div key={notice.id} className="p-4 border border-slate-200 rounded-xl flex justify-between items-start bg-white">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-base text-slate-900">{notice.title}</h3>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">{notice.category || 'General'}</span>
                  </div>
                  <p className="text-slate-600 text-sm mt-1">{notice.description}</p>
                </div>
                {isAdmin && <button onClick={() => handleDeleteNotice(notice.id)} className="text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-semibold">Delete</button>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
