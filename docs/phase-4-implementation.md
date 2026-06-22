# Phase 4: Local & CI/CD Execution (The CLI)

## Goal
Package the intelligence engine into a lightweight NPM package (`@qa-tester/cli`) that developers can install in their projects to orchestrate generation and execution on their own hardware.

---

## 🛑 Addressing the Doubts

### Doubt: "Where does the testing code actually run?"
**Answer:** The code runs precisely where the developer wants it to run:
1. **On their laptop:** By running `npx qa-tester generate`, Playwright executes on their local Macbook or Windows machine.
2. **On GitHub's Servers:** By adding our `.github/workflows/qa-tester.yml` file to their repo, Playwright executes inside a secure GitHub Actions Ubuntu Virtual Machine.
By refusing to run tests on our own backend Docker servers, we eliminate massive hosting costs and completely remove the risk of us accidentally leaking a customer's database credentials or staging environment data.

---

## Architecture Implementation

### How Test Generation Works (In Detail)
Whether the CLI runs locally or on GitHub Actions, the generation mechanism is identical because the Node.js runtime acts exactly the same in both environments:

**1. Codebase Scanning:**
The CLI begins by crawling the local file system (either the laptop's `src/` folder or the GitHub Runner's checked-out workspace).
**2. Local AST Parsing (Zero Egress):**
It uses the `ts-morph` library to build an Abstract Syntax Tree of the React code. It strips away all business logic and extracts only a lightweight JSON object containing button IDs, form inputs, and route paths.
**3. Secure API Request:**
The CLI sends *only* this JSON metadata payload to our Backend API (`POST /cli/generate`). The user's actual source code is NEVER sent over the internet.
**4. AI Test Writing:**
The Backend feeds the metadata to Google Gemini with a strict QA Prompt. Gemini writes the Playwright test and returns the raw `.spec.ts` string.
**5. File Writing:**
The CLI receives the string and creates the `.spec.ts` files directly in the user's local `e2e/` directory (or the GitHub runner's virtual disk). 

### The NPM Package Commands
The CLI is built with `commander` and acts as the orchestrator:
1. **`qa-tester generate`:** Executes the 5-step generation process listed above.
2. **Execution:** The developer can then run standard commands like `npx playwright test` because the generated tests are natively integrated into their existing codebase, completely free of vendor lock-in.

**Outcome:** A highly distributable, zero-setup developer tool that integrates instantly into modern CI/CD pipelines.
