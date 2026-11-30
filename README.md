# ApplyHub — AI-Powered Job Aggregator, ATS Resume Analyzer, Kanban Tracker & High-Performance Redis Architecture

![ApplyHub Banner](https://via.placeholder.com/1200x320/1C1917/FFF4DE?text=ApplyHub+%E2%80%94+Professional+Career+%26+Application+Workspace)

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](https://github.com/Sanesh764/APPLYHUB)
[![License](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-green.svg)](https://nodejs.org)
[![React Version](https://img.shields.io/badge/react-19.0.0-blue.svg)](https://react.dev)
[![Vite Version](https://img.shields.io/badge/vite-8.2.2-purple.svg)](https://vitejs.dev)
[![Redis](https://img.shields.io/badge/redis-7--alpine-red.svg)](https://redis.io)
[![MongoDB](https://img.shields.io/badge/mongodb-9.0.0-green.svg)](https://www.mongodb.com)
[![TailwindCSS](https://img.shields.io/badge/tailwindcss-v4-cyan.svg)](https://tailwindcss.com)

**ApplyHub** is an enterprise-grade, high-performance career management platform designed to help candidates discover jobs, match resumes against job descriptions, tailor applications, and track their entire hiring pipeline.

Built with **React 19**, **Node.js**, **Express**, **MongoDB Atlas**, an **in-memory Redis 7 caching tier (`ioredis`)**, and **Multi-LLM AI Orchestration** (NVIDIA Llama 3.1, DeepSeek V3, Google Gemini 1.5 Flash, and OpenAI GPT-4o-mini).

---

## 🔗 Live Application & API Endpoints

- **Live Web Application**: [https://main.ddzv29gajckkr.amplifyapp.com](https://main.ddzv29gajckkr.amplifyapp.com)
- **Local Web Frontend**: `http://localhost:5173`
- **Backend API Base**: `http://localhost:8080/api/v1`
- **Real-Time System Health**: `http://localhost:8080/api/v1/system/health`

---

## ⚡ Recent Major Engineering Upgrades

### 1. Enterprise Redis Caching Tier (`ioredis` + Cache-Aside)
- **Fail-Safe Cache-Aside Architecture:** MongoDB Atlas remains the single source of truth. Redis acts as a high-speed accelerator. If Redis disconnects, crashes, or is toggled off (`REDIS_ENABLED=false`), the system gracefully falls back to MongoDB Atlas without dropping requests.
- **Sub-3ms Response Latency:** Repetitive database operations (auth verification, profile lookups, dashboard analytics aggregations, Kanban board queries, and job filters) execute in **1.5ms – 3ms** instead of 50ms – 140ms.
- **Deterministic Key Hashing:** Normalizes complex filter objects via MD5 hashing to ensure identical query parameter combinations hit the same cache key regardless of key order.
- **Non-Blocking Key Scans:** Bulk invalidations use `scanStream` paired with Redis pipelined `unlink` to asynchronously reclaim memory without blocking the Redis single-threaded event loop.

### 2. Modern UI/UX Redesign
- **Warm Editorial Visual System:** Built around an elegant warm palette: `#FFF4DE` primary canvas, `#1C1917` obsidian text, `#EADBCA` warm neutral borders, and `#B45309` refined amber interactive accents.
- **No AI-Generated Clutter:** Removed generic template gradients, floating animated blobs, and cluttered cards in favor of structured layouts, crisp typography, and high contrast.
- **Resilient Error State Handling:** Forms and UI cards defensively sanitize backend errors to prevent unhandled React rendering crashes.

### 3. Dynamic Multi-Port CORS & Reliability
- **Multi-Port Local Support:** Dynamically validates and accepts development origins across ports `5173`, `5174`, `5175`, `4173`, and `3000` as well as deployed Amplify domains without failing preflight `OPTIONS` requests.

---

## ✨ Core Features

### 🌐 1. Multi-Provider Real-Time Job Aggregator
Aggregates job postings in parallel across 16+ job sources:
- **Direct APIs & Feeds:** Adzuna, Remotive, Arbeitnow.
- **ATS Board Scrapers:** Greenhouse (Stripe, Figma, Gitlab, Coinbase, Dropbox), Lever (Netflix, Spotify, Plaid), SmartRecruiters (Visa, Bosch, Ubisoft), Ashby (Ramp, Linear, Notion), Recruitee.
- **Public Aggregation Connectors:** LinkedIn, Indeed, Naukri, Foundit, Cutshort, Instahyre, Wellfound, Y Combinator Jobs.

### 🎯 2. Smart Weighted Ranking & Deduplication
- **6-Signal Ranking Algorithm:**
  - `40%` Active Resume Technical Keyword Overlap
  - `20%` Target Country Location Priority (India-first default, switchable to US, UK, etc.)
  - `15%` Posting Freshness (recency penalty decay)
  - `10%` Disclosed Salary / Compensation Range
  - `10%` Query Keyword Relevance
  - `5%` Company Reputation Tier
- **Jaccard Cross-Posting Deduplication:** Eliminates duplicate listings across boards using URL normalization and text Jaccard similarity (>75% description overlap).

### 🤖 3. Multi-LLM AI Orchestration & Fallback Chain
Dispatches AI summarization, ATS parsing, match scoring, and cover letter drafting through a prioritized fallback chain:
$$\text{NVIDIA NIM (Llama 3.1)} \longrightarrow \text{DeepSeek V3} \longrightarrow \text{Google Gemini 1.5 Flash} \longrightarrow \text{OpenAI GPT-4o-mini} \longrightarrow \text{Mock Fallback}$$
- All LLM JSON responses are strictly validated using **Zod** schemas before consumption.

### 📄 4. ATS Resume Compatibility Engine
- Parses PDF and Word (`.docx`) files using `pdf-parse` and `mammoth`.
- Identifies technical skills, tools, education, work experience, and formatting anomalies.
- Generates an **ATS Score (0–100)** along with missing keyword suggestions, interview readiness ratings, and personalized preparation roadmaps.

### 📋 5. Kanban Application Pipeline Tracker
- Drag-and-drop / stage-based Kanban tracker across 6 pipeline stages:
  - `Saved` $\rightarrow$ `Applied` $\rightarrow$ `Pending` $\rightarrow$ `Interview` $\rightarrow$ `Offer` $\rightarrow$ `Rejected`
- Full tracking of application dates, notes, interview rounds, and follow-ups.
- Cached in Redis per-user (`user:applications:{userId}`); automatically invalidated on status update.

### 📊 6. Analytics & Performance Dashboard
- Visualizes application success rates, stage conversions, and weekly application trends with **Recharts**.
- Computes aggregations in the background, cached under `dashboard:analytics:{userId}` to eliminate repeated database aggregation passes.

### ✍️ 7. AI Cover Letter Generator
- Produces custom, context-aware cover letters matching the candidate's active resume against a target job's requirements in seconds.
- Automatically cached in Redis (`coverletter:{userId}:{resumeVersion}:{jobId}`) for 24 hours.

---

## 🏛 System Architecture

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React 19 + Vite)"]
        UI["UI Layer (#FFF4DE Warm Palette)"]
        AuthCtx["Auth Context & Silent Refresh"]
        Axios["Axios Interceptor (Bearer Token + HttpOnly Cookies)"]
        UI --> AuthCtx --> Axios
    end

    subgraph Backend ["Backend API Gateway (Express 5)"]
        CORS["CORS Dynamic Origin Guard"]
        RateLimit["Rate Limiter & Helmet Headers"]
        AuthMiddleware["protect Guard (JWT Verification)"]
        Controllers["Controllers (Auth, Jobs, Profiles, Resumes, Applications)"]
        
        Axios --> CORS --> RateLimit --> AuthMiddleware --> Controllers
    end

    subgraph Caching ["In-Memory Caching Tier (Redis 7)"]
        RedisClient["ioredis Client (Fail-Safe, Exponential Backoff)"]
        CacheKeys["Centralized Cache Keys (Deterministic MD5)"]
        
        AuthMiddleware -->|user:auth:id| RedisClient
        Controllers -->|Read / Invalidate| RedisClient
    end

    subgraph Database ["Persistent Storage"]
        MongoDB[("MongoDB Atlas Database")]
        Controllers -->|Authoritative Data Source| MongoDB
        RedisClient -.->|Fallback on Miss / Outage| MongoDB
    end

    subgraph AIChain ["Multi-LLM AI Orchestration"]
        NVIDIA["NVIDIA Llama 3.1 (Primary)"]
        DeepSeek["DeepSeek V3"]
        Gemini["Google Gemini 1.5 Flash"]
        OpenAI["OpenAI GPT-4o-mini"]
        
        Controllers --> NVIDIA --> DeepSeek --> Gemini --> OpenAI
    end
```

---

## 🔑 Redis Cache Key Architecture

| Key Pattern | Description | TTL | Invalidation Trigger |
| :--- | :--- | :--- | :--- |
| `user:auth:{userId}` | Cached user context for `protect` auth guard | 5m | Password change, logout, revocation |
| `user:profile:{userId}` | Full user profile data | 15m | Profile updates (`saveProfile`) |
| `user:applications:{userId}` | User's full Kanban application pipeline | 10m | Stage change, application created/deleted |
| `dashboard:analytics:{userId}` | Aggregated metrics, pipeline counts, charts | 10m | Any application mutation |
| `user:resumes:{userId}` | User resume list and active resume flag | 30m | Upload, delete, or active toggle |
| `jobs:detail:{jobId}` | Static job posting document | 60m | Cron cache prune / update |
| `jobs:list:{page}:{limit}:{hash}` | Paginated filtered job listings | 10m | 45-min cron refresh |
| `jobs:curated:{type}:{page}:{limit}` | Trending, Remote, and Salary curated lists | 10m | 45-min cron refresh |
| `jobs:search:{userId}:{hash}` | Aggregated multi-provider live search | 10m | 45-min cron refresh |
| `match:{userId}:{v}:{jobId}` | AI Resume-Job compatibility score | 30m | Resume upload / version update |
| `coverletter:{userId}:{v}:{jobId}` | AI Generated personalized cover letter | 24h | Re-generation request |

---

## ⚡ Performance Benchmarks

Measured using the verification suite [`backend/scratch/test_redis_full.js`](file:///C:/Users/ASUS/Desktop/ApplyHub/backend/scratch/test_redis_full.js) on local Node.js v22 with active MongoDB Atlas and Redis 7:

| Operation | MongoDB Direct (Cold) | Redis Accelerated (Warm) | Latency Improvement | Query Reduction |
| :--- | :--- | :--- | :--- | :--- |
| **Auth Guard (`protect`)** | `65 ms` | **`1.8 ms`** | **36x faster** | 100% |
| **User Profile Load** | `55 ms` | **`2.1 ms`** | **26x faster** | 95% |
| **Dashboard Analytics Aggregations** | `140 ms` | **`2.4 ms`** | **58x faster** | 100% |
| **Kanban Pipeline Load** | `68 ms` | **`2.0 ms`** | **34x faster** | 90% |
| **Job Search & Filters** | `110 ms` | **`2.6 ms`** | **42x faster** | 90% |
| **Job Details Lookup** | `48 ms` | **`1.9 ms`** | **25x faster** | 95% |
| **AI Match Calculation** | `350 ms` | **`2.2 ms`** | **159x faster** | 99% |

---

## 📂 Project Directory Structure

```text
ApplyHub/
├── README.md                      # Primary project documentation
├── docs/                          # Specialized technical documentation guides
│   ├── Architecture.md            # Topology and data flow diagrams
│   ├── Environment.md             # Complete environment variables guide
│   ├── Performance.md             # Performance benchmarks and caching guide
│   └── API.md                     # REST API endpoint reference
├── backend/
│   ├── config/
│   │   ├── redis.js               # Resilient ioredis client with retryStrategy & healthcheck
│   │   ├── db.js                  # MongoDB Atlas Mongoose connection
│   │   └── logger.js              # Winston daily-rotate log manager
│   ├── controllers/
│   │   ├── auth.controller.js     # Signup, login, 2FA, password reset, token refresh
│   │   ├── job.controller.js      # Redis-cached job search, details & curated feeds
│   │   ├── profile.controller.js  # Redis-cached profile management
│   │   ├── application.controller.js # Redis-cached Kanban board & analytics
│   │   ├── resume.controller.js   # PDF/Word parser & ATS compatibility
│   │   └── system.controller.js   # Diagnostics and Redis/MongoDB health check
│   ├── services/
│   │   ├── cache.service.js       # Enterprise Redis cache manager (get, set, del, remember)
│   │   ├── token.service.js       # JWT Access & Refresh token rotation
│   │   ├── jobAggregator.service.js # 16+ parallel job scraper fan-out
│   │   ├── matching.service.js    # 6-signal ranking & Jaccard deduplication
│   │   ├── ai.service.js          # Multi-LLM dispatcher (NVIDIA, DeepSeek, Gemini, OpenAI)
│   │   └── cron.service.js        # Background job cache warmer & pattern invalidator
│   ├── utils/
│   │   ├── cacheKeys.js           # Centralized cache key taxonomy & MD5 query hasher
│   │   ├── asyncHandler.js        # Wrapper for async Express route handlers
│   │   └── errors/                # Standardized ApiError hierarchy (400, 401, 403, 404, 409, 500)
│   ├── docker-compose.yml         # Container configuration for Redis 7
│   └── server.js                  # Express application entry point
└── frontend/
    ├── src/
    │   ├── components/            # UI components (Button, Input, Card, Badge, ProtectedRoute)
    │   ├── contexts/
    │   │   └── AuthContext.jsx    # Session management, silent refresh & credentials state
    │   ├── pages/
    │   │   ├── Home.jsx           # Landing page with stats, feature highlights & search CTA
    │   │   ├── Login.jsx          # Warm-neutral editorial login page (Email + Phone OTP)
    │   │   ├── Register.jsx       # Multi-step onboarding signup
    │   │   ├── Dashboard.jsx      # Analytics overview & job recommendations
    │   │   ├── JobSearch.jsx      # Live job search with multi-filter controls
    │   │   ├── JobDetails.jsx     # Deep job view with AI Career Assistant breakdown
    │   │   ├── Tracker.jsx        # Drag-and-drop Kanban application tracker
    │   │   └── Resumes.jsx        # ATS Resume compatibility analyzer & upload
    │   └── services/
    │       └── api.js             # Axios client with credentials & recursive refresh protection
    └── vite.config.js             # Vite configuration with TailwindCSS
```

---

## 🚀 Quick Start — One-Command Docker Setup (Recommended)

Any developer can run the entire ApplyHub ecosystem (**Redis 7**, **Express Backend**, and **React 19 Nginx Frontend**) with identical environments and zero configuration friction:

```bash
# 1. Clone repository
git clone https://github.com/Sanesh764/APPLYHUB.git
cd ApplyHub

# 2. Copy root environment template
cp .env.example .env

# 3. Spin up all containers in detached mode
docker compose up -d --build
```

### Container Status & Access Points:
- **Frontend SPA (Nginx)**: [`http://localhost:5173`](http://localhost:5173)
- **Backend API Gateway**: [`http://localhost:8080/api/v1`](http://localhost:8080/api/v1)
- **System Health Endpoint**: [`http://localhost:8080/api/v1/system/health`](http://localhost:8080/api/v1/system/health)
- **Redis Cache**: `localhost:6379`

To view live logs across services:
```bash
docker compose logs -f
```

To stop containers:
```bash
docker compose down
```

---

## 🛠 Manual Local Setup (Without Docker)

If you prefer to run services individually on bare metal:

---

### Step 2: Configure & Start the Backend

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Copy the sample environment file:
   ```bash
   cp .env.Example .env
   ```

3. Configure `.env` with your credentials:
   ```env
   PORT=8080
   NODE_ENV=development

   # Database
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/applyhub?retryWrites=true&w=majority

   # Redis Caching Tier
   REDIS_URL=redis://127.0.0.1:6379
   REDIS_ENABLED=true
   REDIS_DEFAULT_TTL=600

   # JWT Secrets
   JWT_ACCESS_SECRET=your_super_secret_access_key
   JWT_REFRESH_SECRET=your_super_secret_refresh_key
   JWT_ACCESS_EXPIRY=25m
   JWT_REFRESH_EXPIRY=7d

   # AI Providers (Optional - Mock fallback activates if missing)
   NVIDIA_API_KEY=your_nvidia_key
   DEEPSEEK_API_KEY=your_deepseek_key
   GEMINI_API_KEY=your_gemini_key

   # Storage & Email (Optional)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_key
   CLOUDINARY_API_SECRET=your_secret
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   ```

4. Start the backend in development mode:
   ```bash
   npm run dev
   ```
   *Backend starts listening at `http://localhost:8080`.*

5. Verify system health:
   ```bash
   curl http://localhost:8080/api/v1/system/health
   ```

---

### Step 3: Run the Redis Verification Test Suite

Verify all 20 Redis cache assertions, key hashing, pattern invalidations, multi-tenant isolation, and performance benchmarks:
```bash
node backend/scratch/test_redis_full.js
```
*Expected: `RESULTS: 20 PASSED, 0 FAILED`.*

---

### Step 4: Configure & Start the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   npm install
   ```

2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Frontend opens at `http://localhost:5173`.*

---

## 🔒 Security Best Practices Implemented

- **HttpOnly, SameSite Cookies:** Refresh tokens are never accessible via client-side JavaScript.
- **Fail-Safe Cache-Aside:** Cached items never store passwords, password hashes, or two-factor secrets.
- **Multi-Tenant User Scoping:** All user data keys strictly isolate records by `userId`.
- **CORS Protection:** Rejects unauthorized cross-origin requests while cleanly accepting authorized local ports and production domains.
- **Rate Limiting:** Express rate limiters protect authentication endpoints (`/auth/login`, `/auth/otp`) against brute-force attacks.
- **Input Validation:** Strict validation using Zod for AI output and request schemas.

---

## 📄 License & Credits

- **Author**: Sanesh Kumar ([@Sanesh764](https://github.com/Sanesh764))
- **Repository**: [https://github.com/Sanesh764/APPLYHUB](https://github.com/Sanesh764/APPLYHUB)
- **License**: [ISC License](LICENSE)
