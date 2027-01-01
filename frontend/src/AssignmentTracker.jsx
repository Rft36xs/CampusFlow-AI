import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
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
    const res = await fetch(`${TASK_API_URL}/${id}/toggle`, { method: "PUT" });
    if (res.ok) fetchTasks();
  };

  const handleDeleteTask = async (id) => {
    const res = await fetch(`${TASK_API_URL}/${id}`, { method: "DELETE" });
    if (res.ok) setTasks(tasks.filter((t) => t.id !== id));
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-emerald-600">
      <h2 className="text-xl font-bold text-emerald-700 mb-4">
        📚 Assignment &amp; Exam Tracker
      </h2>
      <form
        onSubmit={handleAddTask}
        className="mb-5 grid grid-cols-1 sm:grid-cols-4 gap-2"
      >
        <input
          type="text"
          placeholder="Subject (e.g., DBMS)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="p-2.5 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="text"
          placeholder="Task (e.g., Lab File)"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          className="sm:col-span-2 p-2.5 border border-slate-300 rounded-lg text-sm"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="flex-1 p-2 border border-slate-300 rounded-lg text-xs"
          />
          <button
            type="submit"
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700"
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
          tasks.map((t) => (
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
                      [{t.subject}]
                    </span>{" "}
                    {t.taskTitle}
                  </div>
                  <div className="text-xs text-slate-500">Due: {t.dueDate}</div>
                </div>
              </div>
              <button
                onClick={() => handleDeleteTask(t.id)}
                className="text-red-500 hover:bg-red-50 px-2.5 py-1 rounded-lg text-xs font-medium"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
