# VidyaSetu Platform Architecture

A modern, comprehensive school management ERP and academic learning platform for **Bhaktivedanta Institute Mission Hr. Sec. School (CBSE Affiliated)**.

The codebase is split into three modular, independently deployable packages:

```
d:\Mabbele\
├── landing/             # Standalone Public School Website (Port 5173)
│   ├── public/assets/   # Public photography, campus building, stem labs
│   └── src/HomePage.tsx # Complete institutional showcase & notices slider
│
├── portal/              # Standalone Vidyasetu LMS & ERP (Port 5174)
│   ├── src/portals/     # Admin, Teacher, Student, and Mobile phone views
│   └── src/services/    # REST API client connecting to backend
│
└── server/              # Backend API & Database Service (Port 4000)
    ├── prisma/          # PostgreSQL schema (Students, Fees, Attendance, GPS)
    └── src/             # Express REST API routes & in-memory dev store
```

---

## 🚀 Quick Start Commands

From the root directory:

| Command | Action | URL |
| :--- | :--- | :--- |
| `npm run dev:landing` | Run public school website | `http://localhost:5173` |
| `npm run dev:portal` | Run Vidyasetu ERP portal | `http://localhost:5174` |
| `npm run dev:server` | Run backend REST API server | `http://localhost:4000/api` |
| `npm run build:all` | Build both `landing` and `portal` frontends | `dist/` |
| `npm run build:landing` | Build only the landing website | `landing/dist/` |
| `npm run build:portal` | Build only the ERP portal | `portal/dist/` |

---

## 🌟 Key Features

1. **Decoupled Architecture**: 
   - Updating the marketing website (events, news, admissions) doesn't risk breaking student grading or fee ledgers.
   - Portal JS bundle is 45% smaller (`350 kB` vs `638 kB`) with zero marketing assets loaded in the authenticated dashboard.
2. **Two-Way Bridge**:
   - The Public Website has quick launch buttons directly targeting `http://localhost:5174?role=STUDENT` / `TEACHER` / `ADMIN`.
   - The Portal has a "Return to School Website" crest in the Topbar, Sidebar, and Mobile header linking directly back to `http://localhost:5173`.
3. **Full-Featured Vidyasetu Mobile UI**:
   - Custom curved Ivy navy hero banner (`#002B66` to `#1250A8`).
   - Center-aligned role switcher pill (`Admin | Teacher | Student`).
   - 4-column quick action grid with collapsible chevron toggle.
   - Live scoped alerts and circulars.
