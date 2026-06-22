# QA Tester

AI-Powered QA Testing Platform to analyze codebases and generate tests.

## 📂 Structure

- `frontend/`: React + Vite UI (Test Analytics Hub)
- `backend/`: Express.js API (AI Generator & Data Storage)
- `packages/shared/`: Shared database schema and TypeScript types
- `packages/cli/`: The Autonomous AI Agent CLI

## 🗺️ Project Phases

This project was built in 5 distinct phases to create a modern, enterprise-ready, zero-data-egress AI testing platform:

1. **Phase 1: Local AST Parsing** - Built a `ts-morph` engine to securely parse React UI components and extract testing metadata (button IDs, forms, routes) locally on the user's machine without uploading proprietary source code.
2. **Phase 2: AI Test Generation** - Integrated Google Gemini to act as a QA Engineer, generating highly robust Playwright (`.spec.ts`) test scripts based purely on UI metadata.
3. **Phase 3: Test Analytics Hub (Dashboard)** - Built a React-based frontend and PostgreSQL backend to serve as the control room, displaying historical test runs and performance metrics.
4. **Phase 4: Local & CI/CD Execution** - Packaged the engine into a developer-friendly NPM CLI (`@qa-tester/cli`) that runs seamlessly on a local laptop or inside a GitHub Actions pipeline.
5. **Phase 5: Autonomous Auto-Healing Agent** - Upgraded the CLI into an Autonomous Agent that generates tests, runs Playwright locally, analyzes JSON failure logs, pings the AI Debugger to fix broken code, and retries automatically without human intervention.

## 🚀 Quick Start

1. **Start the Database**
   ```bash
   cd docker && docker compose up -d
   ```

2. **Install & Setup**
   ```bash
   npm install
   npm run db:push
   npm run db:generate
   ```

   For AI test generation, set a Gemini API key for the backend:
   ```bash
   GOOGLE_API_KEY="your-google-api-key"
   AI_PROVIDER="gemini"
   GEMINI_MODEL="gemini-2.5-flash"
   ```

3. **Run the App**
   ```bash
   # Run both frontend & backend together
   npm run dev
   ```

## ⌨️ Useful Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts both frontend (5173) and backend (3001) |
| `npm run dev:frontend` | Starts only the React frontend |
| `npm run dev:backend` | Starts only the Express backend |
| `npm run db:studio` | Opens Prisma UI to view/edit the database |

## 🗄️ Database Access

If you need to connect manually (e.g. via pgAdmin):
- **URL**: `postgresql://postgres:postgres@localhost:5432/qa_tester`
# QA
