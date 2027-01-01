# 🎓 CampusFlow AI — Smart Campus ERP & Data-Aware AI Study Hub

A full-stack, role-based **College ERP & AI Study Assistant** built with **React (Vite + Tailwind CSS)**, **Java 21 + Spring Boot 4**, **Neon PostgreSQL**, and **Google Gemini AI**.

## 🚀 Live Deployment & Demo Credentials
- **Frontend (Vercel):** [campus-flow-ai-nine.vercel.app](https://vercel.app)
- **Backend API (Render):** `https://campusflow-backend-z39h.onrender.com`

| Portal Role | Demo Email | Password | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **👨‍🎓 Student** | `student@campus.edu` | `student123` | Data-Aware AI Helpdesk, Vector PDF Notes, Attendance %, Fee Dues, Assignments, Helpdesk Contact |
| **👩‍🏫 Faculty** | `faculty@campus.edu` | `faculty123` | Class-wise Attendance Marking (Duplicate-Safe), Notice Publishing (CRUD), AI Assistant |
| **🛡️ Admin** | `admin@campus.edu` | `admin123` | User Directory, Subject Creation, Fee Invoice & Payment Tracking, Support Inbox, Notice Control |

## ✨ Key Features
1. **JWT + BCrypt Role-Based Access Control (RBAC):** Secure stateless authentication with 3 dedicated portals (`STUDENT`, `FACULTY`, `ADMIN`).
2. **Data-Aware AI Study & Helpdesk Assistant:** Injects real-time PostgreSQL context (student attendance, due fees, pending tasks, campus notices) into LLM prompts, paired with **Single-Click Code Copy** and **Vector `jsPDF` Export**.
3. **Attendance & Subject Management:** Enforces `UNIQUE(subject_id, student_id, date)` constraints to prevent duplicate attendance entries and calculates subject-wise percentages automatically.
4. **Fee Management & Invoices:** Tracks Total, Paid, and Pending dues with instant payment status updates.
5. **Optimistic UI Assignment Tracker & Notice Board:** Instant zero-latency checkbox updates, color-coded urgency badges, category filters, and an Admin Support Inbox.

## 🛠️ Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, `react-markdown`, `jsPDF`
- **Backend:** Java 21, Spring Boot 4.0.1, Spring Data JPA, JJWT (`0.12.6`), BCrypt
- **Database & Cloud:** Neon Serverless PostgreSQL, Vercel, Render
