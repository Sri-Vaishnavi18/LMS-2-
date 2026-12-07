# Kaushal Pro LMS — Engineering & Product Recommendations

This document captures actionable **non-AI** engineering and product recommendations across Frontend, Backend, Software Architecture, and Product Management.

---

## 1. Frontend Engineering Recommendations

1. **IndexedDB Offline Asset Cache**
   - Currently `syncQueue.ts` queues offline actions, while course data is bundled in JS. Add an IndexedDB wrapper (e.g., `idb`) to cache SOP diagrams, pre-recorded video/audio clips, and checklist states so workers on 2G/underground sites get instant loads without re-downloading.
2. **Code-Splitting & Route Lazy Loading**
   - `frontend/dist/assets/index-*.js` is ~478 kB (~154 kB gzipped). Use `React.lazy()` + `Suspense` for `CameraScannerModal`, `QRModal`, `SupervisorView`, and `WalletView` (which pull in `jsqr` and `qrcode`) to cut initial load payload for workers.
3. **Deterministic Form Validation & Accessibility (WCAG AA)**
   - Add explicit `aria-label` attributes on all icon-only buttons (TTS listen, theme toggle, logout, toolkit) and keyboard focus-trapping inside modals (`CoursePlayerModal`, `OnboardingModal`, `CameraScannerModal`).
4. **Pre-recorded Regional Audio Clips**
   - Browser `window.speechSynthesis` varies in quality across budget Android devices (especially for Hindi, Tamil, Telugu, Marathi, Bengali, Kannada, etc.). Augment it with pre-recorded, compressed `.mp3`/`.ogg` voiceovers per SOP step stored in `public/audio/` or CDN.

---

## 2. Backend & Software Architecture Recommendations

1. **Server-Side XP & Badge Integrity**
   - Enforce all XP awards and badge unlocks strictly on the Express backend inside Prisma transactions (`prisma.$transaction`). Never accept a raw `xp` delta from the client; instead accept `{ trackId, checklistStepId, quizOptionId }` and compute/verify the reward server-side.
2. **Cryptographically Signed QR Skill Passports**
   - Instead of encoding plain user JSON/IDs in the QR code, sign a compact **JWS (JSON Web Signature)** payload with an asymmetric private key (`ES256`) on the backend. Employers scanning the QR via `CameraScannerModal` can verify authenticity even offline using the embedded public key.
3. **Database Migration from SQLite to PostgreSQL**
   - `backend/prisma/dev.db` (SQLite) is great for local development, but concurrent writes from supervisor proof reviews and worker progress syncs will hit SQLite lock contention in production. Switch `schema.prisma` to PostgreSQL with connection pooling before deployment.
4. **Media & Proof Upload Pipeline**
   - Store supervisor site-proof photos and pre-recorded training videos in object storage (S3 / Cloudflare R2 / MinIO) via **pre-signed upload URLs** instead of storing base64 strings in the database.
5. **Rate Limiting & Real SMS OTP**
   - Add `express-rate-limit` on `/api/v1/auth/*` endpoints and wire a deterministic SMS gateway (MSG91 / Twilio / AWS SNS) with short-lived 5-minute hashed OTPs in Redis or DB.
6. **Clean Up Legacy Root HTML Files**
   - Now that `frontend/` and `backend/` exist, archive or remove the legacy `index.html`, `desktop.html`, `mobile.html`, `dashboard.html`, `shorts.html`, `wallet.html`, and `login.html` at the repo root so there is a single source of truth.

---

## 3. Product Manager (PM) Recommendations

1. **Define & Instrument Core Funnel Metrics (Non-AI Analytics)**
   - Track 4 deterministic events via a lightweight `/api/v1/events` table:
     - `onboarding_completed` (% of workers who pick a trade and finish signup)
     - `sop_checklist_completed` (time-to-complete per trade)
     - `qr_passport_shared` (employer/supervisor scans per week)
     - `job_applied_verified` (conversion from Skill Passport to job application)
2. **Employer / Contractor Verification Loop**
   - A Skill Passport only drives the "+35% wage boost" value prop if employers trust it. Build a zero-login **Public Verification Page** (`/verify/:idNumber`) that any HR manager or site contractor can open by scanning a worker's QR code with a standard phone camera.
3. **Trade-Specific Onboarding Default**
   - Route newly registered workers directly into Module 1 of their chosen trade (`Electrician`, `Solar`, `Logistics`, etc.) immediately after signup instead of dropping them on a generic dashboard.
4. **Offline-Ready "Site Safety Card" Export**
   - Allow workers to download a 1-page printable PDF / high-res PNG of their Skill Passport + QR code from `WalletView` so they can show it at factory gates even if their battery dies or data is off.
5. **Supervisor Batch Attendance & Toolbox Talk Mode**
   - In `SupervisorView`, add a 1-click **"Morning Toolbox Talk"** attendance mode where a site supervisor scans workers' QR passes in sequence and logs a 5-minute safety briefing for the whole crew at once.

---

## 4. Implemented Features & Verification Summary

### Admin Portal & Video Upload System
- **Admin Authentication**:
  - Added `POST /api/v1/auth/admin-login` in `backend/src/modules/auth/auth.routes.ts` (Demo credentials: `admin` / `admin123`).
  - Added an **Admin Login** tab directly on `frontend/src/views/LoginPage.tsx`.
- **Admin Content & Role Management**:
  - Created `backend/src/modules/admin/admin.routes.ts` and updated `backend/prisma/schema.prisma` (`tradeId` & `videoUrl` on `SkillTrack` and `ShortVideo`), synced with SQLite via `npx prisma db push`.
  - Added `frontend/src/views/AdminView.tsx` and wired it into `App.tsx`, `DesktopSidebar.tsx`, and `BottomNav.tsx`.
  - Admins can:
    - Create & delete role-specific courses (`All Trades`, `Electrician`, `Warehouse & Logistics`, `Solar Technician`, `Plumbing`, `Construction`, `Auto & EV Mechanic`, `Welding`).
    - Upload pre-recorded `.mp4` / `.webm` / `.mov` videos from disk (saved to `backend/uploads/videos/` and served via `/uploads`) or attach video URLs.
    - `CoursesView.tsx` and `ShortsView.tsx` fetch live courses/videos from the backend and play uploaded `<video>` files.

### Indian Regional Languages Support
- Expanded `frontend/src/i18n/translations.ts` and the language selector on both `LoginPage.tsx` and `TopDeviceBar.tsx` to support **13 Indian languages**:
  - English (`en`), Hindi (`hi`), Telugu (`te`), Tamil (`ta`), Marathi (`mr`), Bengali (`bn`), Kannada (`kn`), Gujarati (`gu`), Malayalam (`ml`), Punjabi (`pa`), Odia (`or`), Assamese (`as`), and Urdu (`ur`).

### Verification
- `frontend`: `tsc && vite build` passed with 0 errors.
- `backend`: `tsc` passed with 0 errors.
- Live servers verified running at `http://localhost:5174/` (frontend) and `http://localhost:5000/api/health` (backend).
