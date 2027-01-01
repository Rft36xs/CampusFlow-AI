import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const TASK_API_URL = `${BASE_URL}/api/assignments`;

export default function AssignmentTracker() {
  const [tasks, setTasks] = useState([]);
  const [subject, setSubject] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch(TASK_API_URL);
      const data = await res.json();
      if (Array.isArray(data)) setTasks(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !taskTitle.trim()) return;
    const res = await fetch(TASK_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject,
        taskTitle,
        dueDate: dueDate || "No deadline",
        completed: false,
      }),
    });
    if (res.ok) {
      setSubject("");
      setTaskTitle("");
      setDueDate("");
      fetchTasks();
    }
  };

  const handleToggleTask = async (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
    try {
      await fetch(`${TASK_API_URL}/${id}/toggle`, { method: "PUT" });
    } catch {
      fetchTasks();
    }
  };

  const handleDeleteTask = async (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      await fetch(`${TASK_API_URL}/${id}`, { method: "DELETE" });
    } catch {
      fetchTasks();
    }
  };

  const getDueBadge = (dateStr, completed) => {
    if (completed) {
      return {
        text: "✅ Completed",
        cls: "bg-emerald-100 text-emerald-700 border-emerald-200",
      };
    }
    if (!dateStr || dateStr === "No deadline") {
      return {
        text: "No deadline",
        cls: "bg-slate-100 text-slate-600 border-slate-200",
      };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr + "T00:00:00");
    if (isNaN(due.getTime())) {
      return {
        text: dateStr,
        cls: "bg-slate-100 text-slate-600 border-slate-200",
      };
    }
    const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return {
        text: `🚨 Overdue (${Math.abs(diffDays)}d)`,
        cls: "bg-red-100 text-red-700 border-red-200",
      };
    }
    if (diffDays === 0) {
      return {
        text: "🔥 Due Today",
        cls: "bg-orange-100 text-orange-700 border-orange-200",
      };
    }
    if (diffDays <= 3) {
      return {
        text: `⏳ ${diffDays}d left`,
        cls: "bg-amber-100 text-amber-800 border-amber-200",
      };
    }
    return {
      text: `📅 ${diffDays}d left`,
      cls: "bg-sky-100 text-sky-700 border-sky-200",
    };
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-emerald-600">
      <h2 className="text-xl font-bold text-emerald-700 mb-4">
        📚 Assignment &amp; Exam Tracker
      </h2>
      <form
        onSubmit={handleAddTask}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4"
      >
        <input
          type="text"
          placeholder="Subject (e.g., DBMS)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
        />
        <input
          type="text"
          placeholder="Task (e.g., Lab File)"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="flex-1 border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-emerald-700"
          >
            Add
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <p className="text-slate-400 text-center py-4 text-sm">
            Koi pending assignment nahi hai!
          </p>
        ) : (
          tasks.map((t) => {
            const badge = getDueBadge(t.dueDate, t.completed);
            return (
              <div
                key={t.id}
                className="p-3 border border-slate-200 rounded-xl flex justify-between items-center bg-slate-50/60"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => handleToggleTask(t.id)}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer"
                  />
                  <div>
                    <div
                      className={`font-medium text-sm ${t.completed ? "line-through text-slate-400" : "text-slate-800"}`}
                    >
                      <span className="font-bold text-emerald-700">
                        {t.subject}
                      </span>{" "}
                      {t.taskTitle}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500">
                        Due: {t.dueDate}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}
                      >
                        {badge.text}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteTask(t.id)}
                  className="text-red-500 hover:bg-red-50 px-2.5 py-1 rounded-lg text-xs font-medium"
                >
                  Remove
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
