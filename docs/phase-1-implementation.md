# Phase 1: Local AST Parsing (Zero Data Egress)

## Goal
Given any React/Next.js repository, produce a structured, machine-readable representation of the UI (routes, buttons, forms, APIs) locally on the developer's machine without ever uploading their source code to the cloud.

---

## 🛑 Addressing the Doubts

### Doubt 1: "Why use this product instead of just pasting my code into Claude or Gemini?"
**Answer:** If a developer uses Claude or Gemini directly, they have to manually copy their React code, write a prompt, copy the generated test, paste it into a file, run it, copy the error if it fails, paste it back to Claude, and repeat this manually for 50 different routes.
Our Phase 1 implementation automatically uses **Abstract Syntax Tree (AST)** parsing to programmatically crawl the entire codebase. It does the heavy lifting of understanding the project structure autonomously, removing the need for manual prompting entirely.

### Doubt 2: "Enterprise security / I don't want to give you my code!"
**Answer:** The "Zero Data Egress" Architecture. Originally, AI testing tools required cloning the user's GitHub repo to a remote server. We explicitly designed Phase 1 to execute **locally** via an NPM package (`@qa-tester/cli`). 
When the CLI runs, the `ts-morph` AST parser runs strictly on the developer's laptop (or secure CI/CD server). The CLI strips out all business logic, algorithms, and proprietary code. It extracts only a lightweight JSON "Metadata Object" (containing route names, button IDs, and forms) and sends *only* this metadata to our backend. **Your proprietary source code never leaves your computer.**

---

## Architecture Implementation

### The Local Route Extractor
Built using `ts-morph`, the CLI scans the `src/` directory to locate Next.js/React components. 
It analyzes the AST tree to extract:
- `pageContext.forms`: Input fields and submit buttons.
- `pageContext.apiCalls`: Fetch requests and their parameters.
- `pageContext.interactiveElements`: Buttons, links, and click handlers.

**Outcome:** A fully sanitized UI metadata map is generated locally, ensuring the foundation of the platform is incredibly fast, secure, and enterprise-ready.
