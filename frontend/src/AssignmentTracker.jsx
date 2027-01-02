import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const TASK_API_URL = `${BASE_URL}/api/assignments`;

const authHdr = (j) => ({ ...(j ? { "Content-Type": "application/json" } : {}), Authorization: "Bearer " + (localStorage.getItem("cf_token") || "") });
export default function AssignmentTracker() {
  const [tasks, setTasks] = useState([]);
  const [subject, setSubject] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch(TASK_API_URL, { headers: authHdr() });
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
      headers: authHdr(true),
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
      await fetch(`${TASK_API_URL}/${id}/toggle`, { method: "PUT", headers: authHdr() });
    } catch {
      fetchTasks();
    }
  };

  const handleDeleteTask = async (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      await fetch(`${TASK_API_URL}/${id}`, { method: "DELETE", headers: authHdr() });
    } catch {
      fetchTasks();
    }
  };

  const isTaskOverdue = (dateStr, completed) => {
    if (completed || !dateStr || dateStr === "No deadline") return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr + "T00:00:00");
    return !isNaN(due.getTime()) && due < today;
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

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;
  const overdueCount = tasks.filter((t) =>
    isTaskOverdue(t.dueDate, t.completed),
  ).length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const filteredTasks = tasks.filter((t) => {
    if (filter === "pending") return !t.completed;
    if (filter === "completed") return t.completed;
    if (filter === "overdue") return isTaskOverdue(t.dueDate, t.completed);
    return true;
  });

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-emerald-600">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
        <h2 className="text-xl font-bold text-emerald-700">
          📚 Assignment &amp; Exam Tracker
        </h2>
        {totalCount > 0 && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {completedCount}/{totalCount} Done ({progressPercent}%)
          </span>
        )}
      </div>

      {totalCount > 0 && (
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4">
          <div
            className="bg-emerald-600 h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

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

      {totalCount > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {[
            { id: "all", label: `All (${totalCount})` },
            { id: "pending", label: `Pending (${pendingCount})` },
            { id: "overdue", label: `Overdue (${overdueCount})` },
            { id: "completed", label: `Completed (${completedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filter === tab.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <p className="text-slate-400 text-center py-4 text-sm">
            {totalCount === 0
              ? "Koi pending assignment nahi hai!"
              : "Is filter mein koi assignment nahi hai."}
          </p>
        ) : (
          filteredTasks.map((t) => {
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
