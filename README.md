# DocuMind

An intelligent document operating system for semantic search, context-aware Q&A, cross-document analysis, and knowledge extraction.

## Architecture

```
DocuMind/
├── frontend/          # Next.js 15 + TypeScript + Tailwind + ShadCN
├── backend/           # Express.js + TypeScript + Prisma
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```

API runs on [http://localhost:3001](http://localhost:3001)

## Tech Stack

| Layer          | Technology                              |
| -------------- | --------------------------------------- |
| Frontend       | Next.js 15, TypeScript, Tailwind, ShadCN |
| State          | Zustand, React Query                    |
| Backend        | Express.js, TypeScript                  |
| Database       | SQLite (dev) / PostgreSQL (prod)        |
| ORM            | Prisma                                  |
| Auth           | JWT, Google OAuth                       |
| AI             | LangChain, OpenAI, FAISS               |

## Environment Variables

Copy `.env.example` to `.env` in the backend directory and fill in your keys.

## License

MIT
