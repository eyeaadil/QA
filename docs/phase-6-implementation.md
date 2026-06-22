# Phase 6 — Auto-Healer Agent

## Goal

> When a test fails due to UI changes (not bugs), automatically update the test to match the new UI.

A selector changed from `login-btn` to `sign-in-btn`? The healer fixes the test automatically — no developer intervention.

---

## Timeline

| Week | Deliverables |
|------|-------------|
| Week 1 | Healing classifier, selector updater, diff-based healing |
| Week 2 | LLM-powered healing, validation pipeline, approval flow |
| Week 3 | Auto-PR creation, healing history, production hardening |

---

## Architecture

```
Failed Test → Debugger Report (Phase 5) → Healing Classifier
  → Is Healable? → Selector Updater / LLM Healer
  → Validate Healed Test → Store / Create PR
```

---

## Key Concepts

### What is Healable?

| Failure Type | Healable? | Strategy |
|-------------|-----------|----------|
| Selector changed | ✅ Yes | Find new selector in updated AST |
| URL changed | ✅ Yes | Update route in test |
| Text label changed | ✅ Yes | Update text matcher |
| API endpoint changed | ✅ Yes | Update endpoint string |
| Real bug (500 error) | ❌ No | Report to developer |
| Logic change | ❌ No | Needs new test |
| Environment issue | ❌ No | Not a test problem |

### Healing Flow

1. **Classify** — Is this a healable failure? (Use Debugger Report)
2. **Analyze** — What specifically changed? (Compare old AST vs new AST)
3. **Heal** — Generate updated test code
4. **Validate** — Compile + lint the healed test
5. **Approve** — Auto-approve simple fixes, require human review for complex ones

### Selector Healing (Deterministic)

When a `data-testid` changes:
1. Re-run Phase 1 AST parser on the new code
2. Find the element that previously had `login-btn`
3. Discover its new selector (`sign-in-btn`)
4. Find-and-replace in the test code

```typescript
// Old test
await page.getByTestId('login-btn').click();
// Healed test
await page.getByTestId('sign-in-btn').click();
```

### LLM-Powered Healing (Complex Cases)

For structural changes (e.g., form split into steps), use Claude to rewrite the test section with the new PageContext.

### Confidence Tiers

| Confidence | Action |
|-----------|--------|
| ≥ 0.9 | Auto-heal, no review needed |
| 0.7 – 0.9 | Auto-heal, flag for review |
| < 0.7 | Don't heal, notify developer |

### Auto-PR for Healed Tests

If the repo has test files tracked in git, create a PR with the healed test:

```markdown
## 🩹 Auto-Healed Test: login.spec.ts

**What changed:** `data-testid` renamed from `login-btn` to `sign-in-btn`
**Healing confidence:** 95%

This PR updates the test selector to match the new UI.
```

---

## Database Schema

```prisma
model HealingAttempt {
  id              String   @id @default(cuid())
  runId           String
  testId          String
  healingType     String   // "selector" | "url" | "text" | "llm"
  originalCode    String   @db.Text
  healedCode      String   @db.Text
  confidence      Float
  status          String   // "success" | "failed" | "pending_review"
  compileStatus   String?
  createdAt       DateTime @default(now())
}
```

---

## API

```
POST /heal/:runId → Trigger healing attempt
GET /healing-attempts/:id → Get healing result
POST /healing-attempts/:id/approve → Approve healed test
```

---

## Dashboard

### `/repos/:id/healing` — Healing History
List of all healing attempts with status and confidence.

### Healing detail view
Side-by-side diff: original test vs healed test.
