import React, { useState, useEffect } from "react";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://" + ["campusflow-backend-z39h", "onrender", "com"].join(".");
const CONTACT_URL = `${BASE_URL}/api/contact`;
const WEB3_URL = "https://" + ["api", "web3forms", "com"].join(".") + "/submit";
const WEB3_KEY = "6e05f613-e681-4858-bfd0-e255763e368c";

export default function ContactForm({ user, token }) {
  const [name, setName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [inbox, setInbox] = useState([]);

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (isAdmin) fetchInbox();
  }, [isAdmin]);

  const fetchInbox = async () => {
    try {
      const res = await fetch(CONTACT_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setInbox(await res.json());
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSending(true);
    setStatusMsg("");
    let dbOk = false;
    let mailOk = false;

    try {
      const res = await fetch(CONTACT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject: subject || "CampusFlow Query",
          message,
        }),
      });
      dbOk = res.ok;
    } catch {}

    try {
      const wRes = await fetch(WEB3_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3_KEY,
          name,
          email,
          subject: `CampusFlow: ${subject || "Query"}`,
          message,
        }),
      });
      const wData = await wRes.json();
      mailOk = wRes.ok && wData.success;
    } catch {}

    setSending(false);
    if (dbOk || mailOk) {
      setSubject("");
      setMessage("");
      setStatusMsg("✅ Query sent successfully!");
      if (isAdmin) fetchInbox();
    } else {
      setStatusMsg("⚠️ Server waking up, wait 20s and tap Send again.");
    }
  };

  const handleResolve = async (id) => {
    setInbox((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: "RESOLVED" } : m)),
    );
    await fetch(`${CONTACT_URL}/${id}/resolve`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-slate-800">
          {isAdmin
            ? "📩 Support Inbox & Contact Desk"
            : "✉️ Contact Campus Helpdesk"}
        </h2>
        {statusMsg && (
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            {statusMsg}
          </span>
        )}
      </div>

      {!isAdmin && (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Your Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Subject (e.g., Attendance / Fee Query)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
          <textarea
            placeholder="Write your query or message..."
            rows="3"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm resize-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {sending ? "Sending..." : "🚀 Send Query"}
          </button>
        </form>
      )}

      {isAdmin && (
        <div className="space-y-2">
          {inbox.length === 0 ? (
            <p className="text-slate-400 text-center py-4 text-sm">
              Abhi koi student/visitor query nahi aayi hai.
            </p>
          ) : (
            inbox.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex justify-between items-start gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-slate-800">
                    {m.subject || "Query"}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      by {m.name} ({m.email})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{m.message}</p>
                </div>
                {m.status === "RESOLVED" ? (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                    ✅ Resolved
                  </span>
                ) : (
                  <button
                    onClick={() => handleResolve(m.id)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white shrink-0"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
