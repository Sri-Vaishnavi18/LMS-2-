# Kaushal Pro LMS - Architectural Blueprint & Evolution Strategy

**Document Version:** 1.0.0  
**Status:** Architectural Proposal & Roadmap  
**Target Architecture:** Multi-Folder Architecture (`frontend/`, `backend/`, `mobile/`)  
**Scope:** Micro-learning, SOP Checklists, Skill Passport & Job Gateway for Blue-Collar Workers

---

## 1. Domain & Requirements Breakdown

### 1.1 Core Business Purpose
Kaushal Pro is a mobile-first and desktop-responsive LMS engineered specifically for frontline industrial and trades workforces (Electricians, Warehouse Operators, Mechanics, Solar Technicians, Construction Workers). It solves three distinct industry pain points:
1. **Low Reading Literacy:** Overcomes text friction through audio narration (`window.speechSynthesis`), visual equipment diagrams, and localized vernacular text (Hindi, Tamil, Telugu, Marathi, English).
2. **Micro-SOP Field Execution:** Delivers under-5-minute interactive SOP checklists with visual error-identification quizzes.
3. **Verifiable Skill Portability:** Provides tamper-proof, government-aligned (NSQF Level 3 & 4) digital credential passports with cryptographic QR codes and direct employer hiring access (+35% wage boost).

---

### 1.2 Fine-Grained Functional Requirements (FR)

| ID | Module | Functional Requirement |
| :--- | :--- | :--- |
| **FR-01** | **Auth & Onboarding** | Frictionless 10-digit mobile number + 4-digit OTP sign-in. Automatic trade classification selection (Electrician, Solar, Plumbing, etc.) without password barriers. |
| **FR-02** | **Audio Accessibility** | Single-tap Text-to-Speech (TTS) readout of daily learning summaries, safety SOP steps, and badge details in the worker's native language. |
| **FR-03** | **Interactive SOPs** | Step-by-step Standard Operating Procedure (SOP) visual checklists with state persistence, completion rings, and instant XP reward triggers. |
| **FR-04** | **Visual Quiz Engine** | Image-based tool and hazard identification questions with real-time feedback, XP boosts, and module progress increments. |
| **FR-05** | **Bite-Sized Shorts** | Vertical 9:16 short video feed with trade categorization, bookmarking, like counter, and in-feed micro-assessments. |
| **FR-06** | **Skill Passport & QR** | Dynamic digital credential card with 3D tilt interaction, verified NSQF certification levels, Aadhaar linkage, and verifiable QR code. |
| **FR-07** | **Job Marketplace** | Verified job postings highlighting certified worker salary premiums, company verification tags, and 1-tap application requests. |

---

### 1.3 Critical Non-Functional Requirements (NFR)

* **NFR-01: Offline-First Operation:** Must function reliably inside basements, warehouses, and remote job sites with intermittent or zero internet connectivity.
* **NFR-02: Sub-100KB Critical Initial Bundle:** Low-end Android smartphones running on 3G/4G networks must achieve First Contentful Paint (FCP) under 1.2 seconds.
* **NFR-03: Cryptographic Integrity:** Certificates and XP scores must be server-signed to prevent client-side score forgery or tampering.
* **NFR-04: Multi-Lingual Architecture:** String externalization supporting dynamic locale switching without page refreshes.

---

## 2. Target 3-Folder Architecture (`frontend/`, `backend/`, `mobile/`)

To transform the current single-file HTML monolith into a maintainable, enterprise-scale platform, the codebase should be split into three distinct, decoupled directories:

```
LMS-2-/
├── backend/                  # REST/GraphQL API & Sync Engine
│   ├── src/
│   │   ├── config/           # Database, Redis & JWT setup
│   │   ├── modules/
│   │   │   ├── auth/         # Phone/OTP, JWT, User Registry
│   │   │   ├── learning/     # Tracks, SOPs, Quizzes, Video Shorts
│   │   │   ├── passport/     # Badges, XP Engine, Verifiable QR signing
│   │   │   └── jobs/         # Listings, Employers, Applications
│   │   ├── common/           # Middleware, Error Handlers, Logger
│   │   └── server.ts         # Application Entrypoint
│   ├── prisma/               # Schema definitions & migrations
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                 # Web / Desktop & Admin Portal
│   ├── src/
│   │   ├── components/       # Layouts, TopBar, Sidebar, Modals
│   │   ├── views/            # Home, Shorts, Courses, Wallet, Jobs
│   │   ├── hooks/            # useAuth, useAudioTTS, useOfflineSync
│   │   ├── i18n/             # Locale dictionaries (HI, EN, TE, TA, MR)
│   │   ├── stores/           # Zustand/Redux for user & course state
│   │   └── App.tsx
│   ├── index.html            # Clean HTML entrypoint
│   ├── vite.config.ts        # Fast bundling & PWA plugins
│   └── package.json
│
├── mobile/                   # Native Mobile Application (Android/iOS)
│   ├── src/
│   │   ├── screens/          # Native screens matching web views
│   │   ├── components/       # Native UI widgets & Video Player
│   │   ├── services/         # Native SQLite, Camera QR, Push Notifications
│   │   └── App.tsx
│   ├── app.json              # Expo/React Native Configuration
│   ├── package.json
│   └── android/              # Native Android project (for APK build)
│
├── suggestions.md            # This strategic architectural document
└── README.md
```

---

## 3. Backend Plan & API Architecture

### 3.1 Recommended Technology Stack
* **Language/Runtime:** Node.js (TypeScript) with Express/Fastify OR Python FastAPI.
* **Database:** PostgreSQL (with Prisma ORM) for relational integrity between workers, trades, and verified certifications.
* **Cache & Rate-Limiting:** Redis (for OTP verification throttling and hot leaderboards).
* **Asset Storage:** Cloudflare R2 or AWS S3 (for short videos, SOP images, and badge icons).
* **Credential Verification:** Open Badges 3.0 / W3C Verifiable Credentials with ECDSA signed JSON Web Signatures (JWS).

---

### 3.2 Core Database Schema Design

```prisma
// Sample Prisma Schema
model User {
  id              String         @id @default(uuid())
  phoneNumber     String         @unique
  name            String
  tradeId         String
  tradeLevel      Int            @default(3)
  nsqfLevel       String         @default("NSQF L4")
  idNumber        String         @unique
  totalXp         Int            @default(100)
  streakDays      Int            @default(1)
  safetyScore     Int            @default(95)
  hoursCompleted  Float          @default(0.0)
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt
  
  progress        UserProgress[]
  badges          UserBadge[]
}

model SkillTrack {
  id              String         @id
  title           String
  titleHi         String
  tradeId         String
  category        String
  duration        String
  xpReward        Int
  modulesCount    Int
  checklists      SopChecklist[]
  quizzes         QuizQuestion[]
}

model SopChecklist {
  id              String         @id @default(uuid())
  trackId         String
  stepNumber      Int
  taskDescription String
  taskDescriptionHi String
  safetyCritical  Boolean        @default(false)
  track           SkillTrack     @relation(fields: [trackId], references: [id])
}

model UserProgress {
  id              String         @id @default(uuid())
  userId          String
  trackId         String
  percentComplete Int            @default(0)
  completedSteps  Json           // Array of checked checklist IDs
  lastAccessed    DateTime       @default(now())
  user            User           @relation(fields: [userId], references: [id])
}
```

---

### 3.3 RESTful API Endpoints

```
AUTH & PROFILE
POST   /api/v1/auth/send-otp           # Send SMS OTP with rate-limiting
POST   /api/v1/auth/verify-otp         # Verify OTP, generate JWT token
GET    /api/v1/users/me                # Fetch current worker profile & XP
PUT    /api/v1/users/me/trade          # Update worker trade & preferences

LEARNING & PROGRESS
GET    /api/v1/tracks                  # List all skill tracks (cached)
GET    /api/v1/tracks/:id              # Track details, checklist & quiz
POST   /api/v1/progress/sync           # Batch sync checklist & XP updates (Offline sync)
GET    /api/v1/shorts                  # Fetch paginated micro-learning video feed

PASSPORT & CREDENTIALS
GET    /api/v1/passport/verify/:id     # Public verification endpoint for QR scan
POST   /api/v1/passport/issue-badge    # Award cryptographically signed badge

JOBS
GET    /api/v1/jobs                    # List verified jobs filtered by trade
POST   /api/v1/jobs/:id/apply          # 1-tap verified worker application
```

---

## 4. Frontend Binding & Refactoring Strategy

Currently, the frontend lives in a single ~3,700-line HTML file. Here is the step-by-step plan to extract and bind it cleanly into the `frontend/` directory:

1. **Extract Data Models & Dictionaries:**
   - Move `LANGUAGES` and `I18N` to `frontend/src/i18n/`.
   - Move `TRADES`, `SKILL_TRACKS`, `SHORTS_DATA`, and `JOBS_DATA` into `frontend/src/data/` (later fetched via backend APIs).
2. **Componentize Views:**
   - Extract `HomeView` -> `frontend/src/views/HomeView.tsx`
   - Extract `ShortsView` -> `frontend/src/views/ShortsView.tsx`
   - Extract `CoursesView` -> `frontend/src/views/CoursesView.tsx`
   - Extract `WalletView` -> `frontend/src/views/WalletView.tsx`
   - Extract `JobsView` -> `frontend/src/views/JobsView.tsx`
3. **Extract Shared UI & Shell:**
   - Extract `TopDeviceBar` -> `frontend/src/components/TopDeviceBar.tsx`
   - Extract `DesktopSidebar` -> `frontend/src/components/DesktopSidebar.tsx`
   - Extract `BottomNav` -> `frontend/src/components/BottomNav.tsx`
   - Extract `CoursePlayerModal` & `OnboardingModal` -> `frontend/src/components/modals/`
4. **Build Tooling:**
   - Use Vite with `@vitejs/plugin-react` and Tailwind CSS v3/v4 to eliminate the `@babel/standalone` and Tailwind CDN runtime overhead, shrinking bundle size by over 80%.

---

## 5. Mobile Application Plan (Native Android APK / iOS)

For blue-collar frontline workers, a standalone installable APK on low-cost Android phones is essential.

### Approach Options:
* **Option A: React Native with Expo (Recommended):**
  - Shares 80%+ of business logic (hooks, state stores, i18n, API clients) with the web frontend.
  - Native performance for video streaming and smooth vertical Shorts gestures.
  - Native offline storage using **WatermelonDB** or **Expo SQLite**.
  - Direct compilation to release-ready Android APK via `eas build -p android --profile preview`.

* **Option B: Capacitor Web Container:**
  - Wraps the existing responsive HTML/React frontend into an Android WebView APK with minimal changes.
  - Native access to Camera (QR scanning), Audio playback, and local file storage.
  - Fastest time-to-market.

### Native Mobile Enhancements:
1. **Background Audio & Native Speech:** Uses Android native Text-To-Speech engine for natural regional language accents.
2. **Local Video Pre-caching:** Pre-downloads the next 3 shorts/modules over Wi-Fi so workers can learn inside low-signal job sites.
3. **Hardware QR Scanner:** Uses the device camera for instant verification of fellow workers' credentials.

---

## 6. Migration Roadmap Summary

```
   ┌────────────────────────────────────────────────────────┐
   │ Phase 1: Modularize Existing Codebase                  │
   │ • Create frontend/, backend/, mobile/ directory layout │
   │ • Extract components, views, styles, and i18n strings   │
   │ • Replace Babel CDN with modern Vite compile pipeline  │
   └───────────────────────────┬────────────────────────────┘
                               │
                               ▼
   ┌────────────────────────────────────────────────────────┐
   │ Phase 2: Implement Real Backend & Database             │
   │ • Setup PostgreSQL & Prisma ORM                        │
   │ • Build Node.js/FastAPI REST endpoints for Auth & SOPs │
   │ • Replace LocalStorage with authenticated API calls    │
   └───────────────────────────┬────────────────────────────┘
                               │
                               ▼
   ┌────────────────────────────────────────────────────────┐
   │ Phase 3: Build & Package Mobile App (Android APK)      │
   │ • Initialize Expo / Capacitor in mobile/ folder        │
   │ • Implement offline-first caching & background sync    │
   │ • Generate installable release APK for worker devices  │
   └────────────────────────────────────────────────────────┘
```

> **Note:** The current prototype in `index.html`, `desktop.html`, and `mobile.html` remains completely untouched and operational on `http://localhost:8080/`. This document serves as the technical master plan for future implementation turns.

