# INFERRA

**The intelligent gateway and optimization layer between businesses and AI providers.**

INFERRA is the "Cloudflare for AI" — an intelligent API gateway that analyzes, secures, governs, optimizes, and routes every AI API request before a single token is spent. Reduce AI operational costs by 30–70% while enhancing output quality and data privacy.

## Architecture

```
inferra/
├── frontend/     # Next.js 15 SaaS dashboard (React, Tailwind CSS, Shadcn UI)
├── backend/      # Firebase Cloud Functions v2 + Firestore schema & rules
└── ...config
```

### Backend (Firebase)
- **Runtime**: Node.js 20 + TypeScript (strict)
- **Functions**: Firebase Cloud Functions v2 (HTTP, Firestore triggers, Pub/Sub)
- **Database**: Firestore (NoSQL) — users, orgs, prompts, routing, analytics, governance logs
- **Routing Engine**: 10-layer pipeline: parse → analyze → security scan → governance check → optimize → route → rewrite → execute → log → cost-analyze
- **Auth**: Firebase Authentication (JWT-based)

### Frontend (Next.js 15)
- **Framework**: Next.js 15 (App Router)
- **UI**: Tailwind CSS, Radix UI primitives, Shadcn UI components
- **Design**: Dark-themed enterprise SaaS (deep navy, purple gradients, glassmorphism)
- **Auth**: Firebase Client SDK (onAuthStateChanged)

## Getting Started

### Prerequisites
- Node.js 20+
- Firebase CLI (`npm install -g firebase-tools`)
- A Firebase project

### Backend Setup
```bash
cd backend
npm install
npm run build
firebase deploy --only functions
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

**Backend** (`backend/.env`):
```
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
DEEPSEEK_API_KEY=
```

**Frontend** (`frontend/.env.local`):
```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

## Revenue Model
| Plan     | Price   | Requests/mo | Features                                  |
|----------|---------|-------------|-------------------------------------------|
| Free     | $0      | 100         | Basic prompt optimization & routing       |
| Growth   | $19     | 1,000       | Cost intelligence & team analytics        |
| Scale    | $79     | 5,000       | AI procurement advisor, governance engine |
| Enterprise | $999 | Unlimited   | Custom rules, audit logs, SLA guarantees  |

## Key Features
- **Multi-Provider Routing**: Route requests to cheapest/fastest/most accurate model
- **Prompt Optimization**: Compress prompts up to 60% without quality loss
- **Governance Engine**: PII redaction, secret detection, compliance checks
- **Cost Intelligence**: Real-time cost tracking, forecasting, per-team analytics
- **Security Scanning**: Prompt injection detection, content filtering
- **Audit Logging**: Complete request/response trails for SOC 2 compliance

## License
Proprietary — INFERRA Inc.