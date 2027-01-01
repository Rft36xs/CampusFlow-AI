import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const ATT_URL = `${BASE_URL}/api/attendance`;

export default function AttendanceModule({ user, token }) {
  const [subjects, setSubjects] = useState([]);
  const [selectedSub, setSelectedSub] = useState("");
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [students, setStudents] = useState([]);
  const [presentMap, setPresentMap] = useState({});
  const [summary, setSummary] = useState([]);
  const [subCode, setSubCode] = useState("");
  const [subName, setSubName] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const isStaff = user.role === "FACULTY" || user.role === "ADMIN";

  useEffect(() => {
    fetchSubjects();
    if (isStaff) fetchStudents();
    else fetchSummary();
  }, [user.id]);

  const fetchSubjects = async () => {
    const res = await fetch(`${ATT_URL}/subjects`);
    if (res.ok) {
      const data = await res.json();
      setSubjects(data);
      if (data.length > 0 && !selectedSub) setSelectedSub(String(data[0].id));
    }
  };

  const fetchStudents = async () => {
    const res = await fetch(`${ATT_URL}/students`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setStudents(data);
      const map = {};
      data.forEach((s) => (map[s.id] = true));
      setPresentMap(map);
    }
  };

  const fetchSummary = async () => {
    const res = await fetch(`${ATT_URL}/student/${user.id}`);
    if (res.ok) setSummary(await res.json());
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!subCode.trim() || !subName.trim()) return;
    const res = await fetch(`${ATT_URL}/subjects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        code: subCode.toUpperCase(),
        name: subName,
        department: user.department,
      }),
    });
    if (res.ok) {
      setSubCode("");
      setSubName("");
      fetchSubjects();
      setMsg("✅ Subject added!");
    }
  };

  const handleSaveAttendance = async () => {
    if (!selectedSub || students.length === 0) return;
    setSaving(true);
    setMsg("");
    const records = students.map((s) => ({
      studentId: s.id,
      present: !!presentMap[s.id],
    }));
    const res = await fetch(`${ATT_URL}/mark`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ subjectId: Number(selectedSub), date, records }),
    });
    setSaving(false);
    if (res.ok) setMsg("✅ Attendance saved!");
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-slate-800">
          {isStaff
            ? "📋 Class Attendance & Subjects"
            : "📊 My Attendance Overview"}
        </h2>
        {msg && (
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            {msg}
          </span>
        )}
      </div>

      {user.role === "ADMIN" && (
        <form
          onSubmit={handleAddSubject}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-amber-50/70 border border-amber-200 rounded-2xl"
        >
          <input
            type="text"
            placeholder="Code (e.g. CS304)"
            value={subCode}
            onChange={(e) => setSubCode(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          />
          <input
            type="text"
            placeholder="Subject Name"
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          />
          <button
            type="submit"
            className="bg-amber-600 text-white rounded-xl px-4 py-2 text-sm font-semibold"
          >
            + Add Subject
          </button>
        </form>
      )}

      {isStaff ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={selectedSub}
              onChange={(e) => setSelectedSub(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-2">
            {students.map((st) => (
              <div
                key={st.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-800">
                    {st.fullName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {st.enrollmentOrEmpId || "Student"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPresentMap((p) => ({ ...p, [st.id]: !p[st.id] }))
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${presentMap[st.id] ? "bg-emerald-600 text-white" : "bg-red-100 text-red-700"}`}
                >
                  {presentMap[st.id] ? "✅ Present" : "❌ Absent"}
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={handleSaveAttendance}
            disabled={saving}
            className="w-full sm:w-auto bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold"
          >
            {saving ? "Saving..." : "💾 Save Attendance"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {summary.map((item) => (
            <div
              key={item.subjectId}
              className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                    {item.code}
                  </span>
                  <h3 className="font-bold text-sm text-slate-800 mt-1">
                    {item.name}
                  </h3>
                </div>
                <span
                  className={`text-sm font-extrabold ${item.total > 0 && item.percentage < 75 ? "text-red-600" : "text-emerald-600"}`}
                >
                  {item.percentage}%
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full ${item.total > 0 && item.percentage < 75 ? "bg-red-500" : "bg-emerald-600"}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                Attended: {item.present} / {item.total} classes{" "}
                {item.total > 0 && item.percentage < 75
                  ? "• ⚠️ Low Attendance"
                  : ""}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
