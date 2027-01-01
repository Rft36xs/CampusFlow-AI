import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
const NOTICE_API_URL = `${BASE_URL}/api/notices`;

export default function NoticeBoard({ isAdmin, adminPin }) {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [filterCategory, setFilterCategory] = useState("All");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await fetch(NOTICE_API_URL);
      const data = await res.json();
      if (Array.isArray(data)) setNotices(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNotice = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(NOTICE_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Pin": adminPin,
        },
        body: JSON.stringify({ title, description, category }),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        setCategory("General");
        fetchNotices();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteNotice = async (id) => {
    const res = await fetch(`${NOTICE_API_URL}/${id}`, {
      method: "DELETE",
      headers: { "X-Admin-Pin": adminPin },
    });
    if (res.ok) setNotices(notices.filter((n) => n.id !== id));
  };

  const filtered =
    filterCategory === "All"
      ? notices
      : notices.filter((n) => (n.category || "General") === filterCategory);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-blue-600">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h2 className="text-xl font-bold text-slate-800">
          📢 Campus Notice Board
        </h2>
        <div className="flex gap-1.5 flex-wrap">
          {["All", "General", "Exam", "Event", "Urgent"].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium ${filterCategory === cat ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isAdmin && (
        <form
          onSubmit={handleAddNotice}
          className="mb-6 space-y-3 bg-amber-50/60 p-4 rounded-xl border border-amber-200"
        >
          <div className="text-xs font-bold text-amber-800">
            🛡️ Admin Notice Publisher
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Notice Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 p-2.5 border rounded-lg bg-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="p-2.5 border rounded-lg bg-white"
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
            className="w-full p-2.5 border rounded-lg bg-white"
            rows="2"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium"
          >
            {loading ? "Posting..." : "+ Post Notice"}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-slate-500 text-center py-6 text-sm">
            Is category mein abhi koi notice nahi hai.
          </p>
        ) : (
          filtered.map((notice) => (
            <div
              key={notice.id}
              className="p-4 border border-slate-200 rounded-xl flex justify-between items-start bg-white"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-base text-slate-900">
                    {notice.title}
                  </h3>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    {notice.category || "General"}
                  </span>
                </div>
                <p className="text-slate-600 text-sm mt-1">
                  {notice.description}
                </p>
              </div>
              {isAdmin && (
                <button
                  onClick={() => handleDeleteNotice(notice.id)}
                  className="text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  Delete
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
