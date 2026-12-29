<div align="center">
  
  <img src="./frontend/public/profile.png" alt="DocuMind Logo" width="120" style="border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); margin-bottom: 20px;" />

  # 🧠 DocuMind
  **Upload documents, search them by meaning, and ask questions with cited answers**

  [![DocuMind CI](https://github.com/AdityaK05/DocuMind/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AdityaK05/DocuMind/actions/workflows/ci.yml)
  [![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-Backend-43853D?style=for-the-badge&logo=node.js)](https://nodejs.org/)
  [![Pinecone](https://img.shields.io/badge/Pinecone-Vector_DB-000000?style=for-the-badge&logo=data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=)](https://pinecone.io/)
  [![Groq](https://img.shields.io/badge/Groq-LLaMA--3.1-F55036?style=for-the-badge)](https://groq.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

  *A Retrieval-Augmented Generation (RAG) app for PDF, TXT and Markdown files.*

  [Features](#-features) • [Architecture](#-system-architecture) • [Getting Started](#-getting-started) • [Testing](#-testing) • [CI Pipeline](#-ci-pipeline) • [Tech Stack](#-tech-stack)

</div>

<br />

---

## ✨ Features

```mermaid
mindmap
  root((DocuMind))
    Ingestion
      PDF, TXT, Markdown
      1000-character chunks
      Local embeddings
    Retrieval
      SQLite by default
      Pinecone optional
    Answers
      Semantic search
      Groq LLaMA-3.1 QA
      Linked citations
    Access control
      Password sign-in
      Per-workspace permissions
```

---

## 🏗️ System Architecture

Embeddings are computed on the backend with **Transformers.js** (`all-MiniLM-L6-v2`), so no embedding API key is needed.

```mermaid
graph TD
    classDef frontend fill:#4318FF,stroke:#2B3674,stroke-width:2px,color:#fff,rx:10px
    classDef backend fill:#EE5D50,stroke:#d94f43,stroke-width:2px,color:#fff,rx:10px
    classDef db fill:#2B3674,stroke:#4318FF,stroke-width:2px,color:#fff,rx:10px
    classDef ai fill:#00E5FF,stroke:#00B8D4,stroke-width:2px,color:#2B3674,rx:10px

    User((👤 User))

    subgraph "Frontend (Next.js)"
        UI[Web UI]:::frontend
    end

    subgraph "Backend (Node/Express)"
        API[Express Router]:::backend
        PDF[pdf-parse]:::backend
        Embed[Local Embedder<br/>all-MiniLM-L6-v2]:::backend
        SQLite[(SQLite<br/>documents, chunks, users)]:::db
    end

    subgraph "Cloud Services"
        Pinecone[(Pinecone, optional<br/>384-dimensional)]:::db
        Groq[Groq<br/>LLaMA-3.1-8B-Instant]:::ai
    end

    User -- Uploads file / Asks question --> UI
    UI -- API requests with session cookie --> API
    API -- PDF buffer --> PDF
    PDF -- Chunks --> Embed
    Embed -- 384d vectors --> SQLite
    Embed -. when configured .-> Pinecone
    SQLite -- Matching passages --> API
    Pinecone -. matches .-> API
    API -- Context + question --> Groq
    Groq -- Answer --> API
    API -- Answer with citations --> UI
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** 24 (the version CI uses)
- **Groq API Key** (needed for Q&A answers)
- **Pinecone Account** (optional)

### 2. Clone the Repository
```bash
git clone https://github.com/AdityaK05/DocuMind.git
cd DocuMind
```

### 3. Setup the Backend
Open a terminal and configure your environment:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder by copying `.env.example`, then set:
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
DATABASE_URL="file:./dev.db"
JWT_SECRET=a_long_random_string
GROQ_API_KEY=your_groq_api_key_here
# Optional: without it, vectors are searched in the local SQLite database
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX_NAME=documind
```
> **Pinecone setup:** if you use Pinecone, the index needs a dimension of **384** (cosine metric) to match the local embedding model.

Create the database and your first account (PowerShell shown; the password needs at least 12 characters):
```powershell
npx prisma db push
$env:DOCUMIND_USER_EMAIL="you@example.com"
$env:DOCUMIND_USER_PASSWORD="choose-a-long-password"
$env:DOCUMIND_USER_NAME="Your Name"
npm run user:create
```

Start the backend server:
```bash
npm run dev
```

> **Behind a TLS-inspecting proxy:** the embedding model is downloaded from huggingface.co on first use. Set `NODE_EXTRA_CA_CERTS` to your proxy's root certificate (in the shell, not in `.env`) before starting.

### 4. Setup the Frontend
Open a second terminal window:
```bash
cd frontend
npm install
npm run dev
```

Go to `http://localhost:3000` and sign in with the account you created. If the backend runs elsewhere, set `NEXT_PUBLIC_API_URL` before starting or building the frontend.

---

## 🧪 Testing

```bash
# API tests: auth, access control, validation, uploads, rate limiting
cd backend && npm test

# Browser tests (needs Google Chrome and both apps built)
cd backend && npm run build
cd ../frontend && npm run build
cd ../e2e && npm ci && npm test
```

The browser tests use ports 3000 and 3001. To change them, set `E2E_WEB_PORT` and `E2E_API_PORT`, and build the frontend with a matching `NEXT_PUBLIC_API_URL`. They create their own temporary database and stub the Groq API.

---

## 🔁 CI Pipeline

[`ci.yml`](.github/workflows/ci.yml) runs on pushes to `main`, `fix/**` and `feature/**`, on pull requests to `main`, nightly, and on demand.

```mermaid
graph LR
    ID[Generate Build ID]
    BR[Resolve Branch]
    PA[Prepare Artifacts]
    W[Windows Build]
    L[Linux Build]
    M[macOS Build]
    SC[Show Code Commits]
    RS[Build Run Summary]
    P[Package]
    BAT[BAT Tests]
    SA[Security Audit]
    N[Notify Teams on Failure]

    ID & BR & PA --> W & L & M
    ID & BR --> SC & RS
    W & L & M --> P
    P --> BAT & SA
    BAT & SA & SC & RS -. on failure .-> N
```

| Job | What it does |
|---|---|
| Prepare Artifacts | Downloads and caches the embedding model |
| Windows / Linux / macOS Build | Type-check, lint, build and API tests with the real model |
| Package | Bundles the Linux build as `documind-<build id>.tar.gz` |
| BAT Tests | Runs the browser tests against that package |
| Security Audit | `npm audit` and a secret scan |
| Notify Teams on Failure | Posts to Teams if the `TEAMS_WEBHOOK_URL` repository secret is set |

The package is built with `http://localhost:3001` as the API address, so rebuild the frontend with your own `NEXT_PUBLIC_API_URL` before deploying.

---

## 💻 Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 16, React, TailwindCSS, Framer Motion | Web interface |
| **Icons** | Lucide React | UI icons |
| **Backend** | Node.js, Express, TypeScript, Prisma, SQLite | API, sign-in and storage |
| **Embeddings** | @huggingface/transformers | Local vectorization |
| **Vector DB** | SQLite or Pinecone | Similarity search |
| **LLM Provider** | Groq (LLaMA-3.1-8b-instant) | Answer generation |
| **Parsing** | pdf-parse (v1.1.1) | Text extraction from PDFs |
| **Testing** | node:test, Playwright, axe-core | API, browser and accessibility tests |

---

## 📂 Project Structure

```text
DocuMind/
├── frontend/                 # Next.js App Router Frontend
│   ├── src/
│   │   ├── app/              # Routes (Dashboard, Q&A, Search)
│   │   ├── components/       # Reusable UI (Sidebar, Cards, Inputs)
│   │   ├── services/         # API client (api.ts)
│   │   ├── proxy.ts          # Content Security Policy
│   │   └── types/            # Global TypeScript definitions
│   └── package.json
├── e2e/                      # Browser tests
├── .github/                  # CI workflow and shared build action
└── backend/                  # Node.js/Express Backend
    ├── prisma/schema.prisma  # Database schema
    ├── scripts/              # Account creation, model download
    ├── src/
    │   ├── index.ts          # Server initialization
    │   ├── routes.ts         # API endpoints
    │   └── services/         
    │       ├── ingest.ts     # Upload processing
    │       ├── retrieval.ts  # Search over SQLite or Pinecone
    │       ├── pinecone.ts   # Vector DB operations
    │       ├── huggingface.ts# Local embeddings
    │       └── groq.ts       # LLM integration
    ├── test/                 # API tests
    ├── .env                  # Secrets (Not pushed to Git)
    └── package.json
```

---

<div align="center">
  <p>Built with ❤️ by Aditya Kaushik.</p>
</div>
