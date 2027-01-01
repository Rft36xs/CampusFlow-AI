import React, { useState } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "https://onrender.com";

export default function LoginPortal({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [department, setDepartment] = useState("Computer Science");
  const [enrollmentOrEmpId, setEnrollmentOrEmpId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const url = isRegister
      ? `${BASE_URL}/api/auth/register`
      : `${BASE_URL}/api/auth/login`;
    const payload = isRegister
      ? { email, password, fullName, role, department, enrollmentOrEmpId }
      : { email, password };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        onLoginSuccess(data.token, data.user);
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Server waking up or unavailable. Try again in 20s.");
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        onLoginSuccess(data.token, data.user);
      } else {
        setError(data.error || "Demo login failed");
      }
    } catch {
      setError("Backend waking up. Wait 20s and tap again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-md border border-slate-200/80 p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
            🎓 CampusFlow AI
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isRegister
              ? "Create Student / Faculty Account"
              : "Sign in to your Role-Based Portal"}
          </p>
        </div>

        {!isRegister && (
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 space-y-2">
            <p className="text-[11px] font-semibold text-slate-500 text-center uppercase tracking-wider">
              One-Click Demo Portals
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  quickDemoLogin("student@campus.edu", "student123")
                }
                className="py-2 px-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition"
              >
                👨‍🎓 Student
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  quickDemoLogin("faculty@campus.edu", "faculty123")
                }
                className="py-2 px-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition"
              >
                👩‍🏫 Faculty
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("admin@campus.edu", "admin123")}
                className="py-2 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition"
              >
                🛡️ Admin
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
                >
                  <option value="STUDENT">Student</option>
                  <option value="FACULTY">Faculty</option>
                </select>
                <input
                  type="text"
                  placeholder={
                    role === "STUDENT" ? "Enrollment No." : "Employee ID"
                  }
                  value={enrollmentOrEmpId}
                  onChange={(e) => setEnrollmentOrEmpId(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Department (e.g., Computer Science)"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </>
          )}

          <input
            type="email"
            placeholder="College Email (e.g., student@campus.edu)"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            required
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            required
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-semibold px-3 py-2 rounded-xl">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:opacity-95 transition disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="text-xs text-blue-600 font-semibold hover:underline"
          >
            {isRegister
              ? "Already have an account? Sign In"
              : "New Student or Faculty? Register here"}
          </button>
        </div>
      </div>
    </div>
  );
}
