# 🎓 CampusFlow AI — Smart Campus Notice Board & AI Study Hub

**CampusFlow AI** is a full-stack web application designed to streamline campus announcements, academic deadline tracking, and AI-powered exam preparation.

## 🚀 Features
- **🤖 AI Study Assistant (Google Gemini API):**
  - **Explain Mode:** Clear, concise explanations for complex academic topics.
  - **5 MCQs Generator:** Instant practice multiple-choice questions with answers.
  - **Quick Notes Mode:** Bullet-point exam revision cheat sheets.
- **📚 Assignment & Exam Tracker:** Full CRUD tracker backed by PostgreSQL to add subjects, tasks, due dates, and toggle completion status.
- **📢 Role-Based Campus Notice Board:**
  - **Student Mode:** View and filter notices by category (`General`, `Exam`, `Event`, `Urgent`).
  - **Admin Mode (PIN-protected):** Publish new notices and remove outdated announcements.

## 🛠️ Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, `react-markdown`
- **Backend:** Java, Spring Boot (Spring Web, Spring Data JPA)
- **Database:** Neon PostgreSQL (Cloud Serverless Postgres)
- **AI Integration:** Google Gemini REST API (`gemini-3.5-flash-lite`)

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/notices` | Fetch all campus notices |
| `POST` | `/api/notices` | Publish a new notice |
| `DELETE` | `/api/notices/{id}` | Delete a notice |
| `GET` | `/api/assignments` | Fetch all assignments |
| `POST` | `/api/assignments` | Add a new assignment |
| `PUT` | `/api/assignments/{id}/toggle` | Toggle assignment completion |
| `DELETE` | `/api/assignments/{id}` | Remove an assignment |
| `POST` | `/api/ai/ask` | Query Gemini AI Study Assistant |
