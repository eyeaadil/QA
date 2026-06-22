# Phase 5: Autonomous Auto-Healing Agent

## Goal
Replace the human QA Engineer by creating an autonomous loop within the CLI that can detect test failures, analyze the error logs, ping the AI to write a patch, and automatically push the fixed code to the codebase.

---

## 🛑 Addressing the Doubts

### Doubt: "If this runs in GitHub Actions or Locally, how does the autonomous auto-healing actually work without a human?"
**Answer:** The Autonomous Agent adapts perfectly depending on where it is run:

**Scenario A: Running in GitHub Actions (The Cloud)**
GitHub Actions spins up an Ubuntu Virtual Machine. When our CLI runs `qa-tester agent` inside that VM:
1. The Agent spawns `npx playwright test` in the background.
2. If the test fails, Playwright throws an error. The Agent intercepts this error JSON.
3. The Agent secretly calls our backend `POST /cli/heal` API, passing the broken code and the error string.
4. Our AI Debugger writes the fixed code.
5. The Agent overwrites the `.spec.ts` file on the GitHub VM's hard drive and runs Playwright again!
6. Once it passes, the Agent executes `git push` from inside the VM, pushing the newly fixed test directly to the developer's Pull Request. The human did absolutely nothing!

**Scenario B: Running Locally (The Developer's Laptop)**
If a developer runs `npx qa-tester agent --url http://localhost:3000` in their own VS Code terminal:
1. The Agent silently boots up Playwright in the background.
2. If the test fails, it immediately queries the AI Debugger.
3. The developer literally watches their `.spec.ts` file magically update with new code in their IDE, and then they see the terminal output turn Green.
4. The developer can then simply commit the code themselves. It acts as a real-time, side-by-side robotic pair programmer.

---

## Architecture Implementation

### 1. The Agent Command (`agent.ts`)
A recursive loop built in Node.js using `child_process.exec` that handles test execution, error extraction, and file rewriting locally.

### 2. The AI Debugger (`POST /cli/heal`)
A specialized backend endpoint tailored specifically for debugging. Unlike the generator, this LLM prompt focuses on reading stack traces and updating Playwright locators.

### 3. Analytics Sync
At the end of the run, the Agent automatically calls `POST /runs/sync` to upload its final pass/fail status to the Phase 3 Dashboard, completing the architectural loop.

**Outcome:** A true autonomous AI worker that functions as a relentless, zero-maintenance QA Engineer.
