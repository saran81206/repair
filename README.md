# Repair Intelligence Platform — AI-Powered Smart Repair, Reuse & Recycling Ecosystem

> **Smart India Hackathon (SIH 2026) Concept Implementation**

The **Repair Intelligence Platform** addresses the problem of discarded repairable electronics and appliances by providing an AI-driven vision assessment system, explainable recommendations (`REPAIR`, `REUSE`, `RECYCLE`), nearby verified service provider discovery, cryptographic OTP/QR completion verification, and an immutable Eco-Points reward ledger.

---

## 🌟 Key Features

1. **AI Product Vision & Assessment**: Photo upload & computer vision diagnosis generating category, brand, model, visible condition, and issue identification.
2. **Deterministic Recommendation Engine**: Rule-based scoring evaluating repairability index vs recycling suitability.
3. **Partner Network & Discovery**: Interactive list and map discovery of verified repairers and e-waste collection agents with Haversine distance calculations.
4. **Service Request Tracking**: Step-by-step visual status timeline (`PENDING` -> `ACCEPTED` -> `SCHEDULED` -> `IN_PROGRESS` -> `COMPLETED` -> `VERIFICATION_PENDING` -> `VERIFIED`).
5. **OTP & QR Code Verification**: Secure completion validation preventing fraud.
6. **Immutable Eco-Points Ledger**: Single-claim reward enforcement per verified request.
7. **Rewards Catalog**: Voucher redemption engine with points deduction.
8. **Role-Based Portals (RBAC)**: Dedicated dashboards for Consumers, Repair Technicians, Recycling Agents, and Administrators.

---

## 🚀 Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts, React Router v6.
- **Backend**: Python 3.10+, FastAPI, Pydantic v2, SQLAlchemy (AsyncSession), PyJWT, Passlib (bcrypt).
- **Database**: PostgreSQL / SQLite async engine (`schema.sql`).
- **AI & Integrations**: Modular AI Abstraction Layer (`VisionProvider`, `DiagnosisService`, `DecisionEngine`) with high-fidelity Mock Fallback & OpenAI integration options; Google Maps / Haversine distance calculator.

---

## 📂 Monorepo Folder Structure

```
repair-intelligence-platform/
│
├── frontend/             # React + Vite + TypeScript PWA App
│   ├── src/
│   │   ├── components/   # UI Layout & Modal components
│   │   ├── context/      # AuthContext state provider
│   │   ├── layouts/      # MainLayout, PartnerLayout, AdminLayout
│   │   ├── pages/        # Landing, Dashboard, Scan, Result, Discover, Tracking, Rewards, Admin
│   │   ├── services/     # Axios API service handlers
│   │   └── types/        # TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
│
├── backend/              # FastAPI Python Backend
│   ├── app/
│   │   ├── main.py       # FastAPI entry point & CORS
│   │   ├── core/         # Security, database & settings
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── schemas/      # Pydantic v2 schemas
│   │   ├── routers/      # REST API endpoints
│   │   ├── services/     # Business logic services
│   │   ├── ai/           # Vision AI & Decision Engine
│   │   ├── integrations/ # Maps & location service
│   │   └── utils/        # Database seed runner
│   ├── tests/            # Pytest test suite
│   ├── requirements.txt
│   └── .env.example
│
├── database/             # Database SQL DDLs & seed script
│   ├── schema.sql
│   └── seed.sql
│
├── docs/                 # System documentation
│   ├── architecture.md
│   ├── api.md
│   ├── database.md
│   └── deployment.md
│
├── docker-compose.yml
└── README.md
```

---

## 🔑 Demo Login Accounts

All demo accounts use password: `password123`

- **Consumer User**: `user@example.com`
- **Repair Partner**: `repairer@example.com`
- **Recycling Agent**: `recycler@example.com`
- **Administrator**: `admin@example.com`

---

## ⚡ Step-by-Step Local Setup

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python app/main.py
```
The FastAPI backend server will start at `http://localhost:8000`. OpenAPI documentation will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
The Vite development server will launch at `http://localhost:5173`.

---

## 🧪 Running Tests

### Backend Pytest Suite
```bash
cd backend
pytest tests/
```

### Frontend Typecheck & Build
```bash
cd frontend
npm run build
```

---

## 📜 License
Smart India Hackathon 2026 Prototype. Built for sustainable electronic lifecycle management.
"# repair" 
"# repair" 
