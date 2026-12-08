# Internow — Verified Internships & Early-Career Talent Platform

Full-stack internship marketplace and talent discovery platform built with **Java 21 + Spring Boot** (`backend/`) and **React + TypeScript + Tailwind CSS** (`frontend/`).

## Features

- **Main Page:** Hero pitch with "Find internships" & "Hire interns" CTAs, About Internow, 3-step How It Works (Students & Clients), Student & Client testimonials, and closing sign-up CTA.
- **Student Workspace (`/internships`):**
  - **Internships Tab:** Search & filter by skill, stipend, duration, location, and work mode; detail/apply modal; Save; Application status tracking (`Applied`, `Shortlisted`, `Interview`, `Selected`, `Rejected`); and Client Invites.
  - **My Profile Tab:** Profile completion bar, education, skills, resume, GitHub/live projects, Admin-verified certificates, achievements (`Hackathons`, `Competition Ranks`, `Publications`), and **Privacy Controls** (carousel opt-in toggle + contact redaction until application or invite acceptance).
- **Client Workspace (`/clients`):** KPI dashboard, Requirement Form, My Postings (`Draft`, `Under review`, `Open`, `Closed`), Applicant Pipeline, and Student Carousel with filters + "View all" grid.
- **Company Hub (`/company`):** Categorized Blogs, Research Articles with generated PDF downloads, consented Community Spotlights, Events & Webinars, Announcements, Careers, and Newsletter.
- **Admin Panel (`/admin`):** Verify clients, approve/reject postings, verify student certificates, and moderate content.

## Running Locally

### 1. Backend (`backend/`)
```bash
cd backend
./mvnw.cmd spring-boot:run
```
Runs on `http://localhost:8080` (uses H2 in MySQL compatibility mode by default; pass `--spring.profiles.active=mysql` to connect to MySQL 8+).

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev -- --port 5173
```
Runs on `http://localhost:5173` and proxies `/api/*` to `http://localhost:8080`.
