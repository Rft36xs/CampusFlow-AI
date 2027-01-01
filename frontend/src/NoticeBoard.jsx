import React, { useState, useEffect, useRef } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const NOTICE_API_URL = `${BASE_URL}/api/notices`;

export default function NoticeBoard({ isAdmin, token }) {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const descRef = useRef(null);

  useEffect(() => {
    if (descRef.current) {
      descRef.current.style.height = "auto";
      descRef.current.style.height = descRef.current.scrollHeight + "px";
    }
  }, [description]);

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

  const resetForm = () => {
    setTitle("");
    setCategory("General");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmitNotice = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const url = editingId ? `${NOTICE_API_URL}/${editingId}` : NOTICE_API_URL;
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, category, description }),
    });

    if (res.ok) {
      resetForm();
      fetchNotices();
    }
  };

  const handleEditClick = (notice) => {
    setEditingId(notice.id);
    setTitle(notice.title);
    setCategory(notice.category || "General");
    setDescription(notice.description);
    window.scrollTo({
      top: document.body.scrollHeight / 2,
      behavior: "smooth",
    });
  };

  const handleDeleteNotice = async (id) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
    if (editingId === id) resetForm();
    const res = await fetch(`${NOTICE_API_URL}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) fetchNotices();
  };

  const categories = ["All", "General", "Exam", "Event", "Urgent"];
  const filtered =
    selectedCategory === "All"
      ? notices
      : notices.filter((n) => (n.category || "General") === selectedCategory);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-blue-600">
      <h2 className="text-xl font-bold text-slate-800 mb-4">
        📢 Campus Notice Board
      </h2>

      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              selectedCategory === cat
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isAdmin && (
        <form
          onSubmit={handleSubmitNotice}
          className="mb-6 p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-amber-800">
              {editingId ? "✏️ Edit Notice" : "🛡️ Admin Notice Publisher"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-600 underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Notice Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
            >
              <option value="General">General</option>
              <option value="Exam">Exam</option>
              <option value="Event">Event</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>

          <textarea
            ref={descRef}
            placeholder="Notice Description..."
            rows="2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white resize-none overflow-hidden transition-[height] duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700"
          >
            {editingId ? "💾 Update Notice" : "+ Post Notice"}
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
              className="p-4 border border-slate-200 rounded-xl flex justify-between items-start gap-3 bg-white"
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
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleEditClick(notice)}
                    className="text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteNotice(notice.id)}
                    className="text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
