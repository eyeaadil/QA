# Phase 2: AI Test Generation

## Goal
Transform the sanitized UI metadata generated in Phase 1 into robust, executable Playwright (`.spec.ts`) test scripts using Large Language Models (Gemini).

---

## 🛑 Addressing the Doubts

### Doubt: "Running AI tests on the cloud is too costly for solo developers or startups."
**Answer:** We shifted the compute burden away from our servers! By having the CLI do the parsing (Phase 1) and execution (Phase 4), our backend *only* handles the AI generation step. 
Because the CLI only sends us a tiny JSON metadata object (e.g., `{ elements: ["#login-btn", "#email"] }`), our API payload size to the Gemini LLM is incredibly small. This results in ultra-low API costs for us, allowing us to offer the product at a price point that solo developers and small startups can easily afford. 

---

## Architecture Implementation

### The Backend Generation Endpoint
The only responsibility of the Express backend in Phase 2 is the `POST /cli/generate` endpoint.

1. **Input:** The endpoint receives the sanitized JSON route context from the Local CLI.
2. **Prompt Engineering:** It constructs a highly deterministic prompt: 
   *"You are an expert QA Engineer. Write a Playwright test using the Page Object Model for the following elements: [Login Button, Email Input]. Return ONLY valid TypeScript code."*
3. **Execution:** It queries the Gemini API.
4. **Output:** It returns the clean `.spec.ts` string back to the CLI.

**Outcome:** Highly accurate tests are generated in seconds without the backend ever seeing the original React source code.
