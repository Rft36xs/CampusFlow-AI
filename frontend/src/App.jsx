import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import AssignmentTracker from "./AssignmentTracker";
import NoticeBoard from "./NoticeBoard";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
const AI_API_URL = `${BASE_URL}/api/ai/ask`;

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState("");
  const [prompt, setPrompt] = useState("");
  const [aiMode, setAiMode] = useState("explain");
  const [aiReply, setAiReply] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  const handleAdminToggle = (e) => {
    e.preventDefault();
    if (pin === "1234") { setIsAdmin(true); setShowPinInput(false); setPin(""); }
    else { alert("Galat Admin PIN! (Hint: 1234)"); }
  };

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    let finalPrompt = prompt;
    if (aiMode === "mcq") finalPrompt = `Generate 5 multiple-choice practice questions with answers on: ${prompt}`;
    if (aiMode === "summary") finalPrompt = `Give a quick exam-revision bullet-point summary for: ${prompt}`;
    setLoadingAi(true);
    setAiReply("");
    try {
      const res = await fetch(AI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: finalPrompt })
      });
      const data = await res.json();
      setAiReply(data.reply);
    } catch { setAiReply("Server error."); }
    finally { setLoadingAi(false); }
  };
  const [copied, setCopied] = useState(false);




     const [copied, setCopied] = useState(false);

  const handleCopyReply = () => {
    if (!aiReply) return;
    navigator.clipboard.writeText(aiReply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadNotes = () => {
    const contentEl = document.getElementById("ai-reply-content");
    if (!contentEl) return;

    const cloned = contentEl.cloneNode(true);
    cloned.querySelectorAll(".code-copy-btn").forEach((btn) => btn.remove());

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>CampusFlow AI - Study Notes</title>
        <style>
          @page { margin: 16mm; }
          body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; line-height: 1.65; font-size: 13.5px; margin: 0; }
          .pdf-header { border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 16px; }
          .pdf-title { font-size: 22px; font-weight: 800; color: #1e3a8a; margin: 0 0 4px 0; }
          .pdf-sub { font-size: 12px; color: #64748b; margin: 0; }
          h1, h2, h3 { color: #1d4ed8; margin-top: 18px; margin-bottom: 8px; font-weight: 700; }
          h3 { font-size: 15px; }
          p { margin: 8px 0; }
          ul, ol { padding-left: 20px; margin: 8px 0; }
          li { margin-bottom: 5px; }
          strong { color: #0f172a; }
          hr { border: 0; border-top: 1px solid #e2e8f0; margin: 14px 0; }
          pre { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #2563eb; padding: 10px 12px; border-radius: 6px; white-space: pre-wrap; word-wrap: break-word; font-family: Consolas, monospace; font-size: 12px; color: #0f172a; margin: 10px 0; }
          code { font-family: Consolas, monospace; background: #f1f5f9; padding: 1px 4px; border-radius: 4px; font-size: 12px; }
          pre code { background: transparent; padding: 0; }
        </style>
      </head>
      <body>
        <div class="pdf-header">
          <h1 class="pdf-title">CampusFlow AI — Study Notes</h1>
          <p class="pdf-sub">Generated Smart Notes &amp; Code Reference</p>
        </div>
        ${cloned.innerHTML}
      </body>
      </html>
    `);
    doc.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
      setTimeout(() => document.body.removeChild(iframe), 1000);
    }, 300);
  };

  const CodeBlock = ({ children, ...props }) => {
    const [codeCopied, setCodeCopied] = useState(false);
    const handleCopyCode = (e) => {
      const codeText = e.currentTarget.parentElement.querySelector("code")?.innerText || "";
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
        <pre {...props} className="overflow-x-auto bg-slate-900 text-slate-100 p-3 pt-9 rounded-lg text-xs">
          {children}
        </pre>
      </div>
    );
  };







    if (!aiReply) return;
    const cleanText = aiReply
      .replace(/### (.*)/g, "<h3>$1</h3>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");

    const htmlContent = `<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>CampusFlow AI Notes</title><style>body { font-family: Arial, sans-serif; line-height: 1.6; padding: 24px; max-width: 750px; margin: auto; color: #1e293b; background: #ffffff; } h2 { color: #6d28d9; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; } h3 { color: #1d4ed8; margin-top: 20px; }</style></head><body><h2>CampusFlow AI - Study Notes</h2><div>${cleanText}</div></body></html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "CampusFlow-AI-Notes.html";
    link.click();
  };


  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-blue-700">🎓 CampusFlow AI</h1>
            <p className="text-slate-500 text-xs">Smart Campus Notice Board &amp; AI Study Hub</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${isAdmin ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
              {isAdmin ? "🛡️ Admin Mode" : "🎒 Student Mode"}
            </span>
            {isAdmin ? (
              <button onClick={() => setIsAdmin(false)} className="text-xs bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg font-medium">Logout</button>
            ) : (
              <button onClick={() => setShowPinInput(!showPinInput)} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg font-medium">Admin Login</button>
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
              {[{ id: "explain", label: "📖 Explain" }, { id: "mcq", label: "📝 5 MCQs" }, { id: "summary", label: "⚡ Quick Notes" }].map((m) => (
                <button key={m.id} type="button" onClick={() => setAiMode(m.id)} className={`px-3 py-1 rounded-full text-xs font-medium ${aiMode === m.id ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-700"}`}>{m.label}</button>
              ))}
            </div>
          </div>
          <form onSubmit={handleAskAi} className="flex flex-col sm:flex-row gap-2">
            <input type="text" placeholder="Apna doubt ya topic likhein..." value={prompt} onChange={(e) => setPrompt(e.target.value)} className="flex-1 p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500" />
            <button type="submit" disabled={loadingAi} className="bg-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50">{loadingAi ? "Generating..." : "Ask AI"}</button>
          </form>
          {aiReply && (
                      
                                <div className="mt-4 p-5 bg-purple-50/70 border border-purple-200 rounded-xl text-slate-800 text-sm leading-relaxed space-y-2 overflow-hidden break-words [&_pre]:overflow-x-auto [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:my-2 [&_code]:text-xs">

                      
                      
                    

                      <div id="ai-reply-content">
              <ReactMarkdown components={{ pre: CodeBlock }}>
                {aiReply}
              </ReactMarkdown>
            </div>
     <div className="flex gap-2 mt-3">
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
                                                                                                                                                                                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200"
                                                                                                                                                                                                    >
                                                                                                                                                                                                                    ⬇️ Download Notes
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
