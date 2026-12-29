<div align="center">
  
  <img src="./frontend/public/profile.png" alt="DocuMind Logo" width="120" style="border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); margin-bottom: 20px;" />

  # 🧠 DocuMind
  **Next-Generation Document Intelligence & RAG Pipeline**

  [![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-Backend-43853D?style=for-the-badge&logo=node.js)](https://nodejs.org/)
  [![Pinecone](https://img.shields.io/badge/Pinecone-Vector_DB-000000?style=for-the-badge&logo=data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=)](https://pinecone.io/)
  [![Groq](https://img.shields.io/badge/Groq-LLaMA--3.1-F55036?style=for-the-badge)](https://groq.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

  *Transform your static documents into interactive, hyper-intelligent knowledge bases using state-of-the-art Retrieval-Augmented Generation (RAG).*

  [Features](#-features) • [Architecture](#-system-architecture) • [Getting Started](#-getting-started) • [Tech Stack](#-tech-stack)

</div>

<br />

---

## ✨ Features

DocuMind isn't just a document viewer. It's a complete intelligent ecosystem designed to ingest, understand, and interact with your data.

```mermaid
mindmap
  root((DocuMind))
    Ingestion
      PDF Parsing
      Smart Chunking
      Local Embeddings
    Vector Storage
      Pinecone Integration
      High-dimensional Indexing
      Metadata Filtering
    Intelligence
      Semantic Search
      Groq LLaMA-3.1 QA
      Context-Aware Answers
    User Experience
      Next.js App Router
      Glassmorphic UI
      Real-time Dashboard
```

---

## 🏗️ System Architecture

DocuMind uses a highly optimized **Retrieval-Augmented Generation (RAG)** pipeline. We bypass expensive embedding APIs by using **Xenova Transformers** locally on the Node backend, saving costs and drastically reducing latency.

```mermaid
graph TD
    classDef frontend fill:#4318FF,stroke:#2B3674,stroke-width:2px,color:#fff,rx:10px
    classDef backend fill:#EE5D50,stroke:#d94f43,stroke-width:2px,color:#fff,rx:10px
    classDef db fill:#2B3674,stroke:#4318FF,stroke-width:2px,color:#fff,rx:10px
    classDef ai fill:#00E5FF,stroke:#00B8D4,stroke-width:2px,color:#2B3674,rx:10px

    User((👤 User))

    subgraph "Frontend (Next.js)"
        UI[Glassmorphic UI]:::frontend
    end

    subgraph "Backend (Node/Express)"
        API[Express Router]:::backend
        PDF[pdf-parse]:::backend
        Embed[Xenova Local Embedder<br/>all-MiniLM-L6-v2]:::backend
    end

    subgraph "Cloud Services"
        Pinecone[(Pinecone Vector DB<br/>384-dimensional)]:::db
        Groq[Groq LPU<br/>LLaMA-3.1-8B-Instant]:::ai
    end

    User -- Uploads PDF / Asks Question --> UI
    UI -- API Requests --> API
    API -- PDF Buffer --> PDF
    PDF -- Chunks (1000 chars) --> Embed
    Embed -- 384d Vectors --> Pinecone
    Pinecone -- Contextual Matches --> API
    API -- Context + Query --> Groq
    Groq -- Lightning Fast Answer --> API
    API -- Streams to User --> UI
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **Pinecone Account** (Free tier works perfectly)
- **Groq API Key** (Free tier for LLaMA-3.1)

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
> **Pinecone setup:** if you use Pinecone, the index needs a dimension of **384** (cosine metric) to match the local Xenova embedding model.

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

## 💻 Tech Stack

| Domain | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 14, React, TailwindCSS, Framer Motion | Dynamic, fluid, glassmorphic user interface |
| **Icons** | Lucide React | Clean, consistent UI iconography |
| **Backend** | Node.js, Express, TypeScript | Robust API and file stream handling |
| **Embeddings** | @xenova/transformers | 100% Free, local, on-the-fly vectorization |
| **Vector DB** | Pinecone | Ultra-fast similarity search and document retrieval |
| **LLM Provider** | Groq (LLaMA-3.1-8b-instant) | Blazing fast contextual answer generation |
| **Parsing** | pdf-parse (v1.1.1) | Reliable extraction of text from raw PDF buffers |

---

## 📂 Project Structure

```text
DocuMind/
├── frontend/                 # Next.js App Router Frontend
│   ├── src/
│   │   ├── app/              # Routes (Dashboard, Q&A, Search)
│   │   ├── components/       # Reusable UI (Sidebar, Cards, Inputs)
│   │   ├── services/         # API abstraction (api.ts)
│   │   └── types/            # Global TypeScript definitions
│   └── package.json
└── backend/                  # Node.js/Express Backend
    ├── src/
    │   ├── index.ts          # Server initialization
    │   ├── routes.ts         # Core logic (Upload, Search, QA endpoints)
    │   └── services/         
    │       ├── pinecone.ts   # Vector DB Operations
    │       ├── huggingface.ts# Xenova Local Embeddings
    │       └── groq.ts       # LLM Integration
    ├── .env                  # Secrets (Not pushed to Git)
    └── package.json
```

---

<div align="center">
  <p>Built with ❤️ by Aditya Kaushik.</p>
</div>
