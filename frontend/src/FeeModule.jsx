import React, { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";
const FEE_URL = `${BASE_URL}/api/fees`;

export default function FeeModule({ user, token }) {
  const [invoices, setInvoices] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  const isAdmin = user.role === "ADMIN";
  const isStudent = user.role === "STUDENT";

  useEffect(() => {
    if (!isAdmin && !isStudent) return;
    fetchInvoices();
    if (isAdmin) fetchStudents();
  }, [user.id]);

  const fetchInvoices = async () => {
    const url = isAdmin ? FEE_URL : `${FEE_URL}/student/${user.id}`;
    const res = await fetch(
      url,
      isAdmin ? { headers: { Authorization: `Bearer ${token}` } } : {},
    );
    if (res.ok) setInvoices(await res.json());
  };

  const fetchStudents = async () => {
    const res = await fetch(`${BASE_URL}/api/attendance/students`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setStudents(data);
      if (data.length > 0 && !studentId) setStudentId(String(data[0].id));
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!studentId || !title.trim() || !amount) return;
    const res = await fetch(FEE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        studentId: Number(studentId),
        title,
        amount: Number(amount),
        dueDate,
      }),
    });
    if (res.ok) {
      setTitle("");
      setAmount("");
      setDueDate("");
      fetchInvoices();
    }
  };

  const handleMarkPaid = async (id) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, status: "PAID", paidDate: "Today" } : inv,
      ),
    );
    await fetch(`${FEE_URL}/${id}/pay`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchInvoices();
  };

  if (!isAdmin && !isStudent) return null;

  const totalAmt = invoices.reduce((sum, i) => sum + (i.amount || 0), 0);
  const paidAmt = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + (i.amount || 0), 0);
  const dueAmt = totalAmt - paidAmt;

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
      <h2 className="text-lg sm:text-xl font-bold text-slate-800">
        {isAdmin ? "💳 Fee Management & Invoices" : "💳 My Fee Invoices & Dues"}
      </h2>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="text-[11px] text-slate-500 font-semibold">Total</div>
          <div className="text-sm sm:text-base font-extrabold text-slate-800">
            ₹{totalAmt.toLocaleString()}
          </div>
        </div>
        <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="text-[11px] text-emerald-700 font-semibold">Paid</div>
          <div className="text-sm sm:text-base font-extrabold text-emerald-700">
            ₹{paidAmt.toLocaleString()}
          </div>
        </div>
        <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200">
          <div className="text-[11px] text-amber-800 font-semibold">Due</div>
          <div className="text-sm sm:text-base font-extrabold text-amber-800">
            ₹{dueAmt.toLocaleString()}
          </div>
        </div>
      </div>

      {isAdmin && (
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 bg-amber-50/70 border border-amber-200 rounded-2xl"
        >
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Fee Title (e.g. Hostel Fee)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          />
          <input
            type="number"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
          />
          <div className="flex gap-1.5">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="flex-1 border border-slate-300 rounded-xl px-2.5 py-2 text-sm bg-white"
            />
            <button
              type="submit"
              className="bg-amber-600 text-white px-3.5 py-2 rounded-xl text-sm font-semibold"
            >
              + Add
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {invoices.map((inv) => (
          <div
            key={inv.id}
            className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 flex justify-between items-center gap-2"
          >
            <div>
              <div className="font-bold text-sm text-slate-800">
                {inv.title}
              </div>
              <div className="text-xs text-slate-500">
                {isAdmin && inv.studentName ? `${inv.studentName} • ` : ""}₹
                {inv.amount?.toLocaleString()} • Due: {inv.dueDate || "N/A"}
              </div>
            </div>
            {inv.status === "PAID" ? (
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                ✅ Paid
              </span>
            ) : isAdmin ? (
              <button
                onClick={() => handleMarkPaid(inv.id)}
                className="text-xs font-bold px-3 py-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700"
              >
                Mark Paid
              </button>
            ) : (
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                ⏳ Pending
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
