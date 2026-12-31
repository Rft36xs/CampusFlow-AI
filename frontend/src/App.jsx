import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const BASE_URL = "https://" + "crispy-adventure-gg7jjqvqwvp299gp-8080.app.github.dev";
const NOTICE_API_URL = `${BASE_URL}/api/notices`;
const AI_API_URL = `${BASE_URL}/api/ai/ask`;

export default function App() {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [filterCategory, setFilterCategory] = useState('All');
  const [loadingNotice, setLoadingNotice] = useState(false);

  const [prompt, setPrompt] = useState('');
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

    setLoadingAi(true);
    setAiReply('');
    try {
      const res = await fetch(AI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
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
        <header className="text-center py-2">
          <h1 className="text-3xl font-extrabold text-blue-700">🎓 CampusFlow AI</h1>
          <p className="text-slate-600 text-sm mt-1">Smart Campus Notice Board & AI Study Hub</p>
        </header>

        {/* AI Study Assistant Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-purple-600">
          <h2 className="text-xl font-bold mb-3 text-purple-700 flex items-center gap-2">
            🤖 AI Study Assistant
          </h2>
          <form onSubmit={handleAskAi} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Apna doubt poochein (e.g., Explain OS Scheduling Algorithms)..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={loadingAi}
              className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
            >
              {loadingAi ? 'Thinking...' : 'Ask AI'}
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

        {/* Notice Board Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-blue-600">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h2 className="text-xl font-bold text-slate-800">📢 Campus Notice Board</h2>
            
            {/* Category Filter Buttons */}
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

          {/* Add Notice Form */}
          <form onSubmit={handleAddNotice} className="mb-6 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Notice Title (e.g., Mid-Sem Exam Dates)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 p-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="p-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="General">General</option>
                <option value="Exam">Exam</option>
                <option value="Event">Event</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <textarea
              placeholder="Notice Description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="2"
            />

            <button
              type="submit"
              disabled={loadingNotice}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loadingNotice ? 'Posting...' : '+ Post Notice'}
            </button>
          </form>

          {/* Notices List */}
          <div className="space-y-3">
            {filteredNotices.length === 0 ? (
              <p className="text-slate-500 text-center py-6 text-sm">Is category mein abhi koi notice nahi hai.</p>
            ) : (
              filteredNotices.map((notice) => (
                <div key={notice.id} className="p-4 border border-slate-200 rounded-xl flex justify-between items-start bg-white hover:shadow-sm transition">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-base text-slate-900">{notice.title}</h3>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        {notice.category || 'General'}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm mt-1">{notice.description}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteNotice(notice.id)}
                    className="text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
