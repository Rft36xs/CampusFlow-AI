import { useState } from "react";
import ReactMarkdown from "react-markdown";
import html2pdf from "html2pdf.js";
import AssignmentTracker from "./AssignmentTracker";
import NoticeBoard from "./NoticeBoard";

const AI_API_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/ai/ask`
  : "https://onrender.com";

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState("");
  const [prompt, setPrompt] = useState("");
  const [aiMode, setAiMode] = useState("explain");
  const [aiReply, setAiReply] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleAdminToggle = (e) => {
    e.preventDefault();
    if (pin === "1234") {
      setIsAdmin(true);
      setShowPinInput(false);
      setPin("");
    } else {
      alert("Galat Admin PIN! (Hint: 1234)");
    }
  };

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    let finalPrompt = prompt;
    if (aiMode === "mcq")
      finalPrompt = `Generate 5 multiple-choice practice questions with answers on: ${prompt}`;
    if (aiMode === "summary")
      finalPrompt = `Give a quick exam-revision bullet summary on: ${prompt}`;
    setLoadingAi(true);
    setAiReply("");
    try {
      const res = await fetch(AI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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

  const handleDownloadNotes = async () => {
    const contentEl = document.getElementById("ai-reply-content");
    if (!contentEl) return;
    setDownloadingPdf(true);

    try {
      const cloned = contentEl.cloneNode(true);
      cloned.querySelectorAll(".code-copy-btn").forEach((btn) => btn.remove());

      const wrapper = document.createElement("div");
      wrapper.innerHTML = `
        <style>
          .pdf-wrap { font-family: Arial, sans-serif; color: #1e293b; line-height: 1.6; font-size: 13px; padding: 10px; background: #ffffff; }
          .pdf-header { border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 14px; }
          .pdf-title { font-size: 20px; font-weight: 800; color: #1e3a8a; margin: 0 0 4px 0; }
          .pdf-sub { font-size: 11px; color: #64748b; margin: 0; }
          h1, h2, h3 { color: #1d4ed8; margin-top: 16px; margin-bottom: 6px; font-weight: 700; page-break-after: avoid; break-after: avoid; }
          p, li { page-break-inside: avoid; break-inside: avoid; }
          ul, ol { padding-left: 20px; margin: 6px 0; }
          li { margin-bottom: 4px; }
          strong { color: #0f172a; }
          pre { background: #f8fafc !important; color: #0f172a !important; border: 1px solid #cbd5e1; border-left: 4px solid #2563eb; padding: 10px 12px !important; border-radius: 6px; white-space: pre-wrap; word-wrap: break-word; font-family: Consolas, monospace; font-size: 11.5px; margin: 10px 0; page-break-inside: avoid; break-inside: avoid; }
          code { font-family: Consolas, monospace; background: #f1f5f9; color: #0f172a; padding: 1px 4px; border-radius: 4px; font-size: 11.5px; }
          pre code { background: transparent; padding: 0; color: #0f172a !important; }
        </style>
        <div class="pdf-wrap">
          <div class="pdf-header">
            <div class="pdf-title">🎓 CampusFlow AI — Study Notes</div>
            <div class="pdf-sub">Generated Smart Notes &amp; Code Reference</div>
          </div>
          ${cloned.innerHTML}
        </div>
      `;

      const opt = {
        margin: [12, 12, 12, 12],
        filename: "CampusFlow-AI-Notes.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] },
      };

      await html2pdf().set(opt).from(wrapper).save();
    } finally {
      setDownloadingPdf(false);
    }
  };

  const CodeBlock = ({ children, ...props }) => {
    const [codeCopied, setCodeCopied] = useState(false);
    const handleCopyCode = (e) => {
      const codeText =
        e.currentTarget.parentElement.querySelector("code")?.innerText || "";
      navigator.clipboard.writeText(codeText);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    };
    return (
      <div className="relative group my-2">
        <button
          type="button"
          onClick={handleCopyCode}
          className="code-copy-btn absolute top-2 right-2 px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-700 text-slate-100 hover:bg-slate-600 border border-slate-500"
        >
          {codeCopied ? "✅ Copied" : "📋 Copy"}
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

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-blue-700">
              🎓 CampusFlow AI
            </h1>
            <p className="text-slate-500 text-xs">
              Smart Campus Notice Board &amp; AI Study Hub
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${isAdmin ? "bg-amber-100 text-amber-800" : "bg-blue-50 text-blue-700"}`}
            >
              {isAdmin ? "🛡️ Admin Mode" : "👨‍🎓 Student Mode"}
            </span>
            {isAdmin ? (
              <button
                onClick={() => setIsAdmin(false)}
                className="text-xs bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg font-medium"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => setShowPinInput(!showPinInput)}
                className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg font-medium"
              >
                Admin Login
              </button>
            )}
          </div>
          {showPinInput && !isAdmin && (
            <form
              onSubmit={handleAdminToggle}
              className="w-full flex justify-end gap-2 pt-2 border-t border-slate-100"
            >
              <input
                type="password"
                placeholder="PIN (1234)"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-32"
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium"
              >
                Unlock
              </button>
            </form>
          )}
        </header>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-purple-600">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <h2 className="text-xl font-bold text-purple-700">
              🤖 AI Study Assistant
            </h2>
            <div className="flex gap-1.5">
              {[
                { id: "explain", label: "💡 Explain" },
                { id: "mcq", label: "📝 5 MCQs" },
                { id: "summary", label: "⚡ Quick Notes" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAiMode(m.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${aiMode === m.id ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-700"}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <form
            onSubmit={handleAskAi}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              placeholder="Apna doubt ya topic likhein..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={loadingAi}
              className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50"
            >
              {loadingAi ? "Thinking..." : "Ask AI"}
            </button>
          </form>
          {aiReply && (
            <div className="mt-4 p-5 bg-purple-50/70 border border-purple-200 rounded-xl text-slate-800 text-sm leading-relaxed space-y-2 overflow-hidden break-words">
              <div id="ai-reply-content">
                <ReactMarkdown components={{ pre: CodeBlock }}>
                  {aiReply}
                </ReactMarkdown>
              </div>
              <div className="flex gap-2 mt-3 pt-2 border-t border-purple-200/60">
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-purple-100 text-purple-700 hover:bg-purple-200"
                >
                  {copied ? "✅ Copied!" : "📋 Copy Reply"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadNotes}
                  disabled={downloadingPdf}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 disabled:opacity-50"
                >
                  {downloadingPdf ? "⏳ Generating PDF..." : "⬇️ Download PDF"}
                </button>
              </div>
            </div>
          )}
        </div>

        <AssignmentTracker />
        <NoticeBoard isAdmin={isAdmin} />
      </div>
    </div>
  );
}
