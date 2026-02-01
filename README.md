# UBIT Portal - UniGrade Gateway 🚀

**UniGrade Gateway** is a next-generation academic management system designed specifically for the Umaer Basha Institute of Information Technology (UBIT). It provides a high-tech, "Terminal" inspired interface for students, faculty, and administrators to manage the entire academic lifecycle.

---

## 🛠 Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB (via Mongoose).
- **Animations:** Framer Motion (for that smooth, cyber-terminal feel).
- **State/API:** Axios & TanStack Query.
- **Security:** JWT Authentication & Role-Based Access Control (RBAC).

---

## ✨ Key Features

### 👤 User Roles
- **Admin:** Full control over users (Create, Edit, Delete), course creation, and global settings.
- **Teacher:** Manage assignments, grade submissions, and track class-wide progress for assigned courses only.
- **Student:** View courses, submit assignments, track personal progress, and view academic results.

### 🔐 Security & Logic (Recent Improvements)
- **Strict Grading Scoping:** Teachers can only see and grade assignments for courses they are explicitly assigned to.
- **CORS & Network Optimization:** Fixed "Network Error" issues by synchronizing port `5000` and `127.0.0.1` binding.
- **Instant Auth:** Resolved "Landing Page Flash" by initializing authentication state directly from LocalStorage.

### 🖥 Dashboard & UI
- **Terminal Aesthetic:** High-contrast, tech-inspired UI with live status indicators (Systems, Network, Nodes, Kernel).
- **Dynamic Progress:** Automatic calculation of course completion rates based on assignment submissions.
- **AI Assistant:** Integrated chat interface for academic queries.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account or local MongoDB.

### 1. Setup Backend
```bash
cd backend
# Create a .env file with your MONGO_URI and JWT_SECRET
npm install
npm start
```
*Note: The server runs on port 5000.*

### 2. Setup Frontend
```bash
# In the root directory
npm install
npm run dev
```
*Note: The frontend runs on port 8080.*

---

## 📂 Project Structure

- `/src/pages`: Individual page components (Dashboard, Results, AI Assistant, etc.).
- `/src/contexts`: Authentication and Role management logic.
- `/backend/controllers`: Secure business logic for handling data.
- `/backend/models`: Database schemas for Users, Courses, Assignments, and Submissions.

---

## 📝 License
This project is for academic use at UBIT.

---

**Developed for the UBIT Mainnet.**