# Repair Intelligence Platform — System Architecture & Technical Blueprint

> **Smart India Hackathon (SIH 2026)**  
> **System Architecture & Design Specification**

---

## 1. Executive Summary

The **Repair Intelligence Platform** is a unified, software-first circular-economy ecosystem. It addresses electronic and household product waste by providing AI-driven product assessment, deterministic recommendation engines (`REPAIR`, `REUSE`, `RECYCLE`), location-aware partner discovery, cryptographic OTP/QR completion verification, and an immutable Eco-Points reward ledger.

---

## 2. High-Level Architecture Diagram

```mermaid
graph TD
    Client["React 18 + Vite + TS PWA Client"]
    API["FastAPI Backend Gateway (/api/v1)"]
    Auth["JWT & RBAC Auth Middleware"]
    AIPipeline["AI Abstraction Pipeline"]
    Vision["Computer Vision / OCR Provider"]
    DecisionEngine["Explainable Decision Engine"]
    Maps["Maps & Location Service"]
    Verif["OTP / QR Verification Service"]
    Ledger["Eco-Points Immutable Ledger"]
    DB[("PostgreSQL / Supabase DB")]

    Client -->|HTTPS / REST API| API
    API --> Auth
    API --> AIPipeline
    AIPipeline --> Vision
    AIPipeline --> DecisionEngine
    API --> Maps
    API --> Verif
    Verif --> Ledger
    Ledger --> DB
    API --> DB
```

---

## 3. Core Subsystems

### 3.1 Frontend Web PWA Layer (`frontend/`)
- **Core Stack**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts, React Router v6.
- **State Management**: `AuthContext` for JWT session persistence, TanStack Query / Axios for REST API calls.
- **Design System**: Mobile-first responsive glassmorphism interface adhering to sustainability design principles.

### 3.2 Backend API Engine (`backend/`)
- **Core Stack**: Python 3.10+, FastAPI, Pydantic v2 validation models, SQLAlchemy (AsyncSession ORM), PyJWT, bcrypt.
- **Microservice Layout**:
  - `routers/`: REST endpoints for Auth, Products, Analysis, Recommendations, Partners, Requests, Verification, Rewards, Admin.
  - `services/`: Encapsulated domain logic for state machine transitions, reward processing, and moderation.
  - `models/`: SQLAlchemy ORM definitions for 14 relational tables.

### 3.3 AI Abstraction & Decision Pipeline (`backend/app/ai/`)
```text
Uploaded Image / Symptoms
          │
          ▼
   Validation & Preprocessing
          │
          ▼
   Vision Analysis & OCR (OpenAI GPT-4o Vision / Mock Provider)
          │
          ▼
   Product Identity & Fault Extraction
          │
          ▼
   Deterministic Decision Engine (Rules + Confidence Thresholds)
          │
          ▼
   Final Result: REPAIR | REUSE | RECYCLE + Rationale
```

- **Pluggable Interfaces**: `VisionProvider`, `OCRProvider`, `LLMProvider`, `DiagnosisService`, `RecommendationEngine`.
- **Mock Fallback AI**: Intelligent, offline-capable analysis engine enabling full demonstration without external API keys.
- **Explainable Decision Engine**: Combines vision output, observable condition, and user symptoms against deterministic scoring rules to produce explainable actions (`REPAIR`, `REUSE`, or `RECYCLE`).

### 3.4 Cryptographic Verification System (`backend/app/services/verification_service.py`)
- **Numeric OTP**: Generates a short-lived 6-digit OTP code, stores SHA-256 code hash with 15-minute expiration, and enforces a 5-attempt limit.
- **Signed QR Token**: Generates a request-specific signed token payload for contactless partner scanning.
- **Status State Machine**:
  `PENDING` ➔ `ACCEPTED` ➔ `SCHEDULED` ➔ `IN_PROGRESS` ➔ `COMPLETED` ➔ `VERIFICATION_PENDING` ➔ `VERIFIED`

### 3.5 Immutable Eco-Points Ledger (`backend/app/services/eco_service.py`)
- **Ledger Model**: Every points allocation writes a new immutable `eco_transactions` record.
- **Anti-Duplication**: Prevents double-claiming points by verifying prior transaction logs for the specific `request_id`.
- **Points Balance**: `Total Balance = Sum(Earned Points) - Sum(Redeemed Points)`.

---

## 4. Role-Based Access Control (RBAC) Matrix

| Feature / Resource | Consumer (`USER`) | Repair Partner (`REPAIR_PARTNER`) | Recycling Agent (`RECYCLING_AGENT`) | Admin (`ADMIN`) |
| :--- | :---: | :---: | :---: | :---: |
| Product Photo Scan & AI Analysis | ✅ | ✅ | ✅ | ✅ |
| Discover Service Partners | ✅ | ✅ | ✅ | ✅ |
| Submit Service / Collection Request | ✅ | ❌ | ❌ | ✅ |
| Service Request Work Order Queue | ❌ | ✅ | ✅ | ✅ |
| Update Request Status | ❌ | ✅ | ✅ | ✅ |
| Generate & Confirm Verification Code | ✅ | ✅ | ✅ | ✅ |
| Earn & Redeem Eco-Points | ✅ | ✅ | ✅ | ✅ |
| Partner Verification Portal | ❌ | ❌ | ❌ | ✅ |
| Admin Platform Analytics & Audit Logs | ❌ | ❌ | ❌ | ✅ |

---

## 5. Relational Database Schema (`database/schema.sql`)

```
users (id, name, email, password_hash, phone, role, avatar_url, latitude, longitude, created_at, updated_at)
  │
  ├── products (id, user_id, category, brand, model, condition, description)
  │     ├── product_images (id, product_id, storage_path, mime_type, file_size)
  │     ├── ai_analyses (id, product_id, status, category, brand, model, detected_issue, confidence, analysis_json)
  │     └── recommendations (id, product_id, action, priority, reason, estimated_complexity)
  │
  ├── partners (id, owner_id, type, business_name, description, phone, email, address, latitude, longitude, service_categories, verified, rating)
  │     └── service_requests (id, user_id, product_id, partner_id, request_type, description, status, scheduled_at)
  │           ├── request_events (id, request_id, actor_id, status, note)
  │           ├── verifications (id, request_id, method, code_hash, expires_at, verified_at, attempts)
  │           └── eco_transactions (id, user_id, request_id, points, transaction_type, reason)
  │
  ├── rewards (id, name, description, points_required, image_url, active)
  ├── redemptions (id, user_id, reward_id, points, status, redeemed_at)
  ├── notifications (id, user_id, type, title, message, read_at)
  └── admin_audit_logs (id, admin_id, action, entity_type, entity_id, metadata)
```

---

## 6. Deployment Topology

```text
               ┌────────────────────────┐
               │    Vercel Edge CDN     │
               │   (React 18 PWA Dist)   │
               └───────────┬────────────┘
                           │ HTTPS API Calls
                           ▼
               ┌────────────────────────┐
               │   FastAPI App Server   │
               │   (Cloud Run / Docker) │
               └───────────┬────────────┘
                           │ PostgreSQL Protocol
                           ▼
               ┌────────────────────────┐
               │ Supabase PostgreSQL DB │
               │ (Tables + RLS + Storage)│
               └────────────────────────┘
```
