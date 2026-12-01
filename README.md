# HARRISDEV PRD GENERATOR

AI-powered web application built with React, TypeScript, Tailwind CSS, Express, and Google Gemini API (`@google/genai`) that transforms product ideas into comprehensive, developer-ready 25-section Product Requirements Documents (PRDs).

---

## Key Features

- **25-Section AI PRD Generation Engine**: Structured 3-phase generation covering Product Strategy, Functional & Non-Functional Requirements, UI/UX, System Architecture, Database Schema, API Specifications, Security, MVP Scope, Roadmap, Testing, Deployment, Risks, and KPIs.
- **Interactive PRD Editor**: Edit Markdown, live sanitized preview, split-view mode, section-by-section AI regeneration, real-time document search, autosave to `localStorage`, and version history snapshots with one-click restore.
- **12 AI Engineering & Product Tools**: Generate Complete PRD, Generate Individual Section, Improve PRD, Expand Requirements, Simplify Technical Language, Analyze Product Ideas, Find Missing Requirements, Generate User Stories, Database Schema, API Documentation, Development Tasks, and Technical Specifications.
- **12 Industry PRD Templates**: SaaS Application, E-commerce, AI Web Application, Mobile Application, Education Platform, Healthcare System, Inventory Management, CRM System, ERP System, Booking System, Marketplace, and Business Management System.
- **Multi-Format Document Export & Google Docs**:
  - **Markdown (`.md`)** with Table of Contents & numbered headings
  - **PDF (`.pdf`)** with Cover Page, Table of Contents, numbered headings, typography, and page numbers
  - **Microsoft Word (`.docx`)** with Cover Page, Table of Contents, structured headings, and page numbers
  - **Google Docs Integration**: Sign in with Google (Firebase Auth), export PRDs as formatted Google Docs, update linked Google Docs with explicit confirmation, and import existing Google Docs into the PRD workflow
- **AI Auto-Fill PRD Form**: Populate all 13 PRD form fields from a short product idea or the HARRISDEV PRD Generator specification
- **Dark Mode & Light Mode**: High-contrast Dark Navy default theme with Electric Blue & Cyan accents and clean Light Mode toggle.
- **Push Notification System**: Native browser Web Notification API integration + in-app Notification Center & toast alerts for generation, autosave, and export events.
- **Bilingual Support**: Default Bahasa Indonesia UI & PRD output with instant English switch.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion
- **Backend**: Express + TypeScript (`tsx` in development, Node.js in production)
- **AI SDK**: `@google/genai` (`gemini-4-hydrogen`) — strictly server-side
- **Export Engines**: `jspdf` (PDF), `docx` (Word), Markdown generator
- **Persistence**: Browser `localStorage` for PRDs, drafts, history, notifications, and preferences (zero API keys stored client-side)

---

## Installation & Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   APP_URL="http://localhost:3000"
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

4. **Typecheck & Production Build**:
   ```bash
   npm run lint
   npm run build
   ```

5. **Run in Production**:
   ```bash
   NODE_ENV=production npm start
   ```

---

## API Endpoints

- `GET /api/health` — Server health check
- `POST /api/prd/generate-batch` — Generates structured PRD batches (1: sections 1–9, 2: sections 10–17, 3: sections 18–25)
- `POST /api/prd/regenerate-section` — Regenerates an individual PRD section with optional custom instructions
- `POST /api/prd/transform` — Runs AI tools (`improve`, `expand`, `simplify`, `analyze`, `missing`, `user_stories`, `database_schema`, `api_docs`, `dev_tasks`, `tech_specs`)
- `POST /api/ai/chat` — Conversational AI Product Architect chat with optional PRD context

---

**HARRISDEV — CREATE. INNOVATE. GROW.**
