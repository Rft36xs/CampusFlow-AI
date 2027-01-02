import { useState, useEffect } from "react";

export function PasswordModal({ baseUrl, token, onClose }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg(null);
    const res = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ oldPassword, newPassword })
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok) { setMsg({ ok: true, text: data.message }); setOldPassword(""); setNewPassword(""); }
    else setMsg({ ok: false, text: data.error || "Failed to update" });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-slate-900 text-lg">Change Account Password</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        {msg && <div className={`text-xs p-2.5 rounded-lg font-medium ${msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{msg.text}</div>}
        <input type="password" required placeholder="Current Password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm" />
        <input type="password" required minLength={6} placeholder="New Password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm" />
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600">Cancel</button>
          <button disabled={loading} className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white">{loading ? "Saving..." : "Update Password"}</button>
        </div>
      </form>
    </div>
  );
}

export function BrandFooter({ baseUrl }) {
  const [online, setOnline] = useState(null);
  useEffect(() => {
    fetch(`${baseUrl}/api/health`).then((r) => setOnline(r.ok)).catch(() => setOnline(false));
  }, [baseUrl]);
  return (
    <footer className="mt-10 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
      <div className="flex items-center gap-2 font-medium text-slate-700">
        <span className="font-bold text-indigo-600">CampusFlow AI</span>
        <span>&copy; {new Date().getFullYear()} &bull; Enterprise Academic ERP</span>
      </div>
      <div className="flex items-center gap-4">
        <span>JWT + RBAC Secured</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 font-semibold text-slate-700">
          <span className={`h-2 w-2 rounded-full ${online === false ? "bg-amber-500" : "bg-emerald-500 animate-pulse"}`}></span>
          {online === false ? "Waking Core API..." : "All Systems Operational"}
        </span>
      </div>
    </footer>
  );
}

export function AuditModal({ baseUrl, token, onClose }) {
  const [logs, setLogs] = useState(null);
  useEffect(() => {
    fetch(`${baseUrl}/api/audit`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : [])).then(setLogs).catch(() => setLogs([]));
  }, [baseUrl, token]);
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-slate-900 text-lg">Enterprise Admin Audit Trail</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
          {!logs ? <p className="py-6 text-center text-slate-500">Loading audit logs...</p>
            : logs.length === 0 ? <p className="py-6 text-center text-slate-500">No activity recorded yet.</p>
            : logs.map((l) => (
              <div key={l.id} className="py-2.5 flex justify-between gap-3">
                <div><span className="font-semibold text-indigo-600">{l.actorName}</span>: <span className="text-slate-700">{l.action}</span></div>
                <span className="text-slate-400 whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
