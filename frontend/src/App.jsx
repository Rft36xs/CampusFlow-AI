import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { jsPDF } from "jspdf";
import AssignmentTracker from "./AssignmentTracker";
import NoticeBoard from "./NoticeBoard";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const AI_API_URL = `${BASE_URL}/api/ai/ask`;

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [pinError, setPinError] = useState("");
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState("");
  const [prompt, setPrompt] = useState("");
  const [aiMode, setAiMode] = useState("explain");
  const [aiReply, setAiReply] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleAdminToggle = async (e) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setVerifyingPin(true);
    setPinError("");
    setPinError("");
    setPinError("");
    try {
      const res = await fetch(`${BASE_URL}/api/notices/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (res.ok) {
        setIsAdmin(true);
        setAdminPin(pin);
        setShowPinInput(false);
        setPin("");
      } else {
        setPinError("Invalid Admin PIN");
      }
    } catch {
      setPinError("Server unavailable");
    } finally {
      setVerifyingPin(false);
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

  const handleDownloadNotes = () => {
    if (!aiReply) return;
    setDownloadingPdf(true);
    try {
      const doc = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const maxWidth = pageWidth - margin * 2;
      let y = 18;

      const checkPage = (needed = 8) => {
        if (y + needed > pageHeight - 16) {
          doc.addPage();
          y = 18;
        }
      };

      // Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(30, 58, 138);
      doc.text("CampusFlow AI - Study Notes", margin, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("Generated Smart Notes & Code Reference", margin, y);
      y += 4;

      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 8;

      const lines = aiReply.split("\n");
      let inCode = false;

      for (let rawLine of lines) {
        if (rawLine.trim().startsWith("```")) {
          inCode = !inCode;
          y += 2;
          continue;
        }

        if (inCode) {
          doc.setFont("courier", "normal");
          doc.setFontSize(9.5);
          doc.setTextColor(15, 23, 42);
          const wrapped = doc.splitTextToSize(rawLine || " ", maxWidth - 6);
          for (const wLine of wrapped) {
            checkPage(5);
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, y - 3.5, maxWidth, 5, "F");
            doc.text(wLine, margin + 3, y);
            y += 4.8;
          }
          continue;
        }

        let line = rawLine.trim();
        if (!line) {
          y += 3;
          continue;
        }

        // Convert --- into a clean divider line
        if (/^-{3,}$/.test(line)) {
          y += 2;
          checkPage(6);
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.4);
          doc.line(margin, y, pageWidth - margin, y);
          y += 5;
          continue;
        }

        // Headings (#, ##, ###) - keep with next paragraph
        if (/^#{1,3}\s+/.test(line)) {
          const headingText = line
            .replace(/^#{1,3}\s+/, "")
            .replace(/\*\*/g, "");
          y += 3;
          checkPage(18);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(13);
          doc.setTextColor(29, 78, 216);
          const wrapped = doc.splitTextToSize(headingText, maxWidth);
          for (const wLine of wrapped) {
            doc.text(wLine, margin, y);
            y += 6.5;
          }
          continue;
        }

        // Bullets (* or -) with bold lead-in support
        const isBullet = /^[-*]\s+/.test(line);
        if (isBullet) {
          line = line.replace(/^[-*]\s+/, "");
          const boldMatch = line.match(/^\*\*(.+?)\*\*(.*)$/);
          if (boldMatch) {
            const label = "•  " + boldMatch[1].replace(/`/g, "");
            const rest = boldMatch[2].replace(/\*\*/g, "").replace(/`/g, "");
            checkPage(7);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(15, 23, 42);
            doc.text(label, margin, y);
            const labelW = doc.getTextWidth(label + " ");
            doc.setFont("helvetica", "normal");
            doc.setTextColor(30, 41, 59);
            const firstWrapped = doc.splitTextToSize(
              rest.trim(),
              maxWidth - labelW,
            );
            if (firstWrapped.length > 0) {
              doc.text(firstWrapped[0], margin + labelW, y);
              y += 5.8;
              const remainingText = firstWrapped.slice(1).join(" ");
              if (remainingText) {
                const restWrapped = doc.splitTextToSize(
                  remainingText,
                  maxWidth - 4,
                );
                for (const rLine of restWrapped) {
                  checkPage(6);
                  doc.text(rLine, margin + 4, y);
                  y += 5.8;
                }
              }
            } else {
              y += 5.8;
            }
            continue;
          }
          line = "•  " + line;
        }

        const cleanLine = line.replace(/\*\*/g, "").replace(/`/g, "");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);

        const wrapped = doc.splitTextToSize(
          cleanLine,
          isBullet ? maxWidth - 4 : maxWidth,
        );
        for (let i = 0; i < wrapped.length; i++) {
          checkPage(6);
          doc.text(wrapped[i], isBullet && i > 0 ? margin + 4 : margin, y);
          y += 5.8;
        }
      }

      // Page numbers footer
      const totalPages = doc.internal.getNumberOfPages();
      for (let pNum = 1; pNum <= totalPages; pNum++) {
        doc.setPage(pNum);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Page ${pNum} of ${totalPages} • CampusFlow AI`,
          pageWidth / 2,
          pageHeight - 8,
          { align: "center" },
        );
      }

      doc.save("CampusFlow-AI-Notes.pdf");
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
                onClick={() => {
                  setIsAdmin(false);
                  setAdminPin("");
                }}
                className="text-xs bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg font-medium"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowPinInput(!showPinInput);
                  setPinError("");
                }}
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
                placeholder="Enter Admin PIN"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (pinError) setPinError("");
                }}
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
          {pinError && !isAdmin && (
            <div className="w-full flex justify-end pt-1">
              <div className="inline-flex items-center gap-2 bg-red-50/90 border border-red-200/80 text-red-600 text-xs font-semibold px-3 py-1 rounded-full shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>{pinError}</span>
                <button
                  type="button"
                  onClick={() => setPinError("")}
                  className="text-red-400 hover:text-red-700 ml-0.5"
                >
                  ✕
                </button>
              </div>
            </div>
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
        <NoticeBoard isAdmin={isAdmin} adminPin={adminPin} />
      </div>
    </div>
  );
}
