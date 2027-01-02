import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { downloadModernPdf } from "./pdfExport";
import { PasswordModal, BrandFooter, AuditModal } from "./BrandExtras";
import AssignmentTracker from "./AssignmentTracker";
import NoticeBoard from "./NoticeBoard";
import LoginPortal from "./LoginPortal";
import AttendanceModule from "./AttendanceModule";
import FeeModule from "./FeeModule";
import ContactForm from "./ContactForm";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const AI_API_URL = `${BASE_URL}/api/ai/ask`;

export default function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("cf_token") || "",
  );
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cf_user") || "null");
    } catch {
      return null;
    }
  });
  const [allUsers, setAllUsers] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [aiMode, setAiMode] = useState("explain");
  const [aiReply, setAiReply] = useState("");
  const [aiImage, setAiImage] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  useEffect(() => {
    if (!token) return;
    const orig = window.fetch;
    window.fetch = async (...args) => {
      const res = await orig(...args);
      if (res.status === 401 && String(args[0]).startsWith(BASE_URL)) handleLogout();
      return res;
    };
    return () => { window.fetch = orig; };
  }, [token]);
  const [showUsers, setShowUsers] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  useEffect(() => { if (user?.role === 'ADMIN' && token) { fetch(`${BASE_URL}/api/auth/users`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.ok ? r.json() : []).then(d => d.length && setAllUsers(d)).catch(() => {}); } }, [user, token]);
  const chatKey = user ? `cf_ai_chat_${user.role}_${user.id || user.email}` : null;
  useEffect(() => {
    if (!chatKey) { setPrompt(""); setAiReply("");
    setAiImage(""); return; }
    try {
      const saved = JSON.parse(localStorage.getItem(chatKey) || "{}");
      setPrompt(saved.prompt || "");
      setAiReply(saved.aiReply || "");
    } catch { setPrompt(""); setAiReply("");
    setAiImage(""); }
  }, [chatKey]);
  useEffect(() => {
    if (chatKey && (prompt || aiReply)) {
      localStorage.setItem(chatKey, JSON.stringify({ prompt, aiReply }));
    }
  }, [chatKey, prompt, aiReply]);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const isAdmin = user?.role === "ADMIN" || user?.role === "FACULTY";
  const handleLoginSuccess = (t, u) => {
    localStorage.setItem("cf_token", t);
    localStorage.setItem("cf_user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };
  const handleLogout = () => {
    localStorage.removeItem("cf_token");
    localStorage.removeItem("cf_user");
    setToken("");
    setUser(null);
    setAllUsers([]);
    setPrompt("");
    setAiReply("");
    setAiImage("");
  };
  const loadDirectory = async () => {
    if (showUsers) { setShowUsers(false); return; }
    setShowUsers(true);
    if (allUsers.length > 0) return;
    setLoadingUsers(true);
    const res = await fetch(`${BASE_URL}/api/auth/users`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
    if (res && res.ok) setAllUsers(await res.json());
    setLoadingUsers(false);
  };

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    let finalPrompt = prompt;
    if (aiMode === "mcq")
      finalPrompt = `Generate 5 multiple-choice practice questions with answers on: ${prompt}`;
    if (aiMode === "summary")
      finalPrompt = `Give a quick exam-revision bullet summary on: ${prompt}`;
    if (aiMode === "image") {
      setLoadingAi(true);
      setAiReply("");
      setAiImage("");
      try {
        const res = await fetch(AI_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ prompt: `Convert this into a short 10-word English image description only, no extra text: ${prompt}` }),
        });
        const data = await res.json();
        const desc = (data.reply || prompt).trim();
        setAiImage(`https://image.pollinations.ai/prompt/${encodeURIComponent(desc)}?width=768&height=768&nologo=true&seed=${Date.now()}`);
      } catch {
        setAiImage(`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=768&nologo=true`);
      } finally {
        setLoadingAi(false);
      }
      return;
    }
    setLoadingAi(true);
    setAiReply("");
    setAiImage("");
    try {
      const res = await fetch(AI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: finalPrompt }),
      });
      const data = await res.json();
      setAiReply(data.reply);
    } catch {
      setAiReply("Server error.");
    } finally {
      setLoadingAi(false);
    }
  };

  const handleCopyReply = () => {
    if (!aiReply) return;
    navigator.clipboard.writeText(aiReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadNotes = () => {
    if (!aiReply) return;
    setDownloadingPdf(true);
    try {
      downloadModernPdf(aiReply, user?.name || "Student");
    } catch (err) {
      console.error("PDF Export Error:", err);
      alert("PDF export failed: " + err.message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const CodeBlock = ({ children, ...props }) => {
    const [ok, setOk] = useState(false);
    const copy = (e) => {
      navigator.clipboard.writeText(
        e.currentTarget.parentElement.querySelector("code")?.innerText || "",
      );
      setOk(true);
      setTimeout(() => setOk(false), 2000);
    };
    return (
      <div className="relative my-2">
        <button
          type="button"
          onClick={copy}
          className="code-copy-btn absolute top-2 right-2 px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-700 text-slate-100 border border-slate-500"
        >
          {ok ? "✅ Copied" : "📋 Copy"}
        </button>
        <pre
          {...props}
          className="overflow-x-auto bg-slate-900 text-slate-100 p-3 pt-9 rounded-lg text-xs"
        >
          {children}
        </pre>
      </div>
    );
  };

  if (!token || !user)
    return <LoginPortal onLoginSuccess={handleLoginSuccess} />;

  const roleBadge = {
    STUDENT: {
      label: "👨‍🎓 Student Portal",
      cls: "bg-blue-50 text-blue-700 border-blue-200",
    },
    FACULTY: {
      label: "👩‍🏫 Faculty Portal",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    ADMIN: {
      label: "🛡️ Admin Portal",
      cls: "bg-amber-50 text-amber-800 border-amber-200",
    },
  }[user.role] || {
    label: user.role,
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50/40 to-purple-50/40 p-3.5 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-5">
        <header className="bg-white/95 p-4 sm:p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-3">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-blue-700">
                🎓 CampusFlow AI
              </h1>
              <p className="text-slate-600 text-xs mt-0.5">
                Welcome,{" "}
                <span className="font-bold text-slate-800">
                  {user.fullName}
                </span>{" "}
                • {user.department}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
              <span
                className={`whitespace-nowrap inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full border ${roleBadge.cls}`}
              >
                {roleBadge.label}
              </span>
              {user.role === "ADMIN" && (
                <button
                  onClick={loadDirectory}
                  className="whitespace-nowrap inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-900 px-3 py-1.5 rounded-full font-semibold"
                >
                  {loadingUsers ? "⏳ Loading..." : showUsers ? "Hide Users" : "👥 Users"}
                </button>
              )}
              {user?.role === "ADMIN" && {user?.role === "ADMIN" && <button onClick={() => setShowAuditModal(true)} className="whitespace-nowrap inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full font-semibold border border-indigo-200">📜 Audit</button>}}<button onClick={() => setShowPassModal(true)} className="text-xs border border-slate-300 bg-white text-slate-700 px-3 py-1.5 rounded-full font-semibold">Password</button><button onClick={handleLogout}
                className="text-xs bg-slate-800 text-white px-3.5 py-1.5 rounded-full font-semibold"
              >
                Logout
              </button>
            </div>
          </div>
          {user.role === "ADMIN" && showUsers && allUsers.length > 0 && (
            <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {allUsers.map((u) => (
                <div
                  key={u.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs"
                >
                  <div>
                    <div className="font-bold">{u.fullName}</div>
                    <div className="text-slate-500">{u.email}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full font-semibold bg-white border">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </header>
        <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80">
          <div className="flex flex-wrap justify-between items-center gap-2.5 mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-slate-800">
              🤖 AI Study Assistant
            </h2>
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1.5 rounded-2xl">
              {[
                { id: "explain", label: "💡 Explain" },
                { id: "mcq", label: "📝 5 MCQs" },
                { id: "summary", label: "⚡ Quick Notes" },
              { id: "image", label: "🎨 Image" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAiMode(m.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${aiMode === m.id ? "bg-purple-600 text-white" : "text-slate-600"}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <form
            onSubmit={handleAskAi}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              placeholder="Apna doubt ya topic likhein..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 border border-slate-300 rounded-2xl px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={loadingAi}
              className="bg-purple-600 text-white px-6 py-3 rounded-2xl font-semibold text-sm disabled:opacity-50"
            >
              {loadingAi ? "Thinking..." : "✨ Ask AI"}
            </button>
          </form>
          {user.role === "STUDENT" && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              <span className="text-[11px] font-semibold text-slate-400">
                Ask Campus AI:
              </span>
              {[
                "📊 What is my attendance?",
                "💳 Do I have any due fees?",
                "📚 Which assignments are pending?",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPrompt(q)}
                  className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          {aiImage && (
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center">
            <img src={aiImage} alt="AI Generated" className="mx-auto rounded-xl max-h-96 shadow-md" />
            <a href={aiImage} target="_blank" rel="noreferrer" className="inline-block mt-3 px-4 py-1.5 bg-purple-600 text-white text-xs font-semibold rounded-xl">🔍 Open Full Image</a>
          </div>
        )}
        {aiReply && (
            <div className="mt-4 p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 text-sm leading-relaxed space-y-2 overflow-hidden break-words">
              <div id="ai-reply-content">
                <ReactMarkdown components={{ pre: CodeBlock }}>
                  {aiReply}
                </ReactMarkdown>
              </div>
              <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-purple-100 text-purple-700"
                >
                  {copied ? "✅ Copied!" : "📋 Copy Reply"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadNotes}
                  disabled={downloadingPdf}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-blue-100 text-blue-700"
                >
                  {downloadingPdf ? "⏳ Generating PDF..." : "⬇️ Download PDF"}
                </button>
              </div>
            </div>
          )}
        </div>
        <AttendanceModule user={user} token={token} />
        <AssignmentTracker />
        <FeeModule user={user} token={token} />
        <NoticeBoard isAdmin={isAdmin} token={token} />
        <ContactForm user={user} token={token} />
        <BrandFooter baseUrl={BASE_URL} />
        {showAuditModal && user?.role === "ADMIN" && <AuditModal baseUrl={BASE_URL} token={token} onClose={() => setShowAuditModal(false)} />}
        {showPassModal && <PasswordModal baseUrl={BASE_URL} token={token} onClose={() => setShowPassModal(false)} />}
      </div>
    </div>
  );
}
