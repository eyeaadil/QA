# Phase 7 — Quality Intelligence Platform

## Goal

> Transform from a testing tool into a quality intelligence platform that engineering managers open every week.

Measure, track, and improve software quality over time. Single quality score. Flakiness detection. Coverage tracking. Weekly digests.

---

## Timeline

| Week | Deliverables |
|------|-------------|
| Week 1 | Metrics pipeline, test history store, aggregation jobs |
| Week 2 | Flakiness engine, quality score, trend analysis |
| Week 3 | Dashboard UI, charts (Recharts), repository overview |
| Week 4 | Weekly reports (Resend), alerts, production hardening |

---

## Architecture

```
Test Runs → Metrics Aggregator → Analytics DB
  → Flakiness Engine → Quality Score Engine → Dashboard
  → Alert Engine → Weekly Digest (email)
```

---

## Folder Structure

```
services/analytics/
├── src/
│   ├── services/
│   │   ├── metrics-aggregator.ts     # Nightly aggregation
│   │   ├── flakiness-engine.ts       # Stable/flaky/broken classification
│   │   ├── coverage-engine.ts        # Route coverage calculation
│   │   ├── quality-score.ts          # Composite quality score
│   │   ├── trend-analyzer.ts         # Historical trend analysis
│   │   ├── alert-engine.ts           # Threshold-based alerts
│   │   ├── weekly-digest.ts          # Email report generation
│   │   └── route-risk.ts             # Risk scoring per route
│   └── types/
│       └── index.ts
```

---

## Key Features

### 1. Flakiness Detection

Analyze last 14 days of test runs:

```typescript
if (passRate > 0.95) status = 'stable';
else if (passRate > 0.30) status = 'flaky';
else status = 'broken';
```

**Pattern detection:**
- Pass → Pass → Fail → Pass → Pass = **Flaky**
- Fail → Fail → Fail → Fail = **Broken**
- Pass → Pass → Pass → Pass = **Stable**

### 2. Quality Score (0-100)

```typescript
score = (
  coverage * 0.30 +      // % routes with tests
  stability * 0.35 +     // % stable test pass rate
  detectionSpeed * 0.20 + // How fast bugs are caught
  (1 - flakyRatio) * 0.15 // Inverse of flaky test ratio
) * 100;
```

| Score | Rating |
|-------|--------|
| 90+ | Excellent |
| 75–89 | Good |
| 60–74 | Fair |
| < 60 | Poor |

### 3. Coverage Engine

```typescript
coverage = testedRoutes / totalRoutes;
// 18 tested / 24 total = 75%
```

Track which routes have tests and which are uncovered.

### 4. Trend Analysis

Store daily snapshots. Show quality trend over 30/90 days:
```
Jan → 68  |  Feb → 72  |  Mar → 81  →  +13 points
```

### 5. Route Risk Analysis

Score each route by risk:
```typescript
riskScore = (lowCoverage * 3) + (highFailureRate * 4) + (manyBugs * 3);
```

Output: "Checkout Route — Risk Score: 89"

### 6. Alert Engine

Trigger alerts when:
- Quality score drops > 10%
- Critical path failing 3x in 24h
- New flaky test detected
- Coverage drops below threshold

### 7. Weekly Digest Email

Every Monday via Resend:
```
Weekly QA Report — ecommerce-app

Quality Score: 74 → 79 (+5)
Coverage: 72% → 81% (+9%)
New Flaky Tests: 2
Real Bugs Found: 4
```

### 8. Critical Path Monitoring

Tag routes as "Critical" (login, checkout, payment, signup).
Separate dashboard section with health status.

---

## Database Schema

```prisma
model TestMetricsDaily {
  id          String   @id @default(cuid())
  repoId      String
  date        DateTime @db.Date
  passed      Int
  failed      Int
  healed      Int      @default(0)
  avgDuration Float?
  @@unique([repoId, date])
}

model RouteCoverage {
  id            String  @id @default(cuid())
  repoId        String
  route         String
  hasTest       Boolean
  coverageScore Float   @default(0)
}

model RepositoryMetrics {
  id            String   @id @default(cuid())
  repoId        String
  passRate      Float
  flakyRatio    Float
  qualityScore  Float
  coverage      Float
  updatedAt     DateTime @updatedAt
}

model QualityHistory {
  id           String   @id @default(cuid())
  repoId       String
  date         DateTime @db.Date
  qualityScore Float
  coverage     Float
  passRate     Float
  @@unique([repoId, date])
}

model Alert {
  id        String   @id @default(cuid())
  repoId    String
  type      String   // quality_drop | flaky_detected | critical_failure
  message   String
  resolved  Boolean  @default(false)
  createdAt DateTime @default(now())
}

model TestHealth {
  id       String @id @default(cuid())
  repoId   String
  testId   String
  status   String // stable | flaky | broken
  passRate Float
  @@unique([repoId, testId])
}
```

---

## API Endpoints

```
GET /repos/:id/overview      → { qualityScore, coverage, flakyTests, bugsFound }
GET /repos/:id/flaky          → List of flaky tests
GET /repos/:id/trends         → Quality/coverage/passRate over time
GET /repos/:id/coverage       → Route coverage details
GET /repos/:id/alerts         → Active alerts
GET /repos/:id/risk           → Route risk scores
```

---

## Dashboard Pages (React + Vite)

### `/repos/:id/quality` — Quality Overview
- Quality Score gauge (0-100)
- Coverage percentage
- Pass rate
- Flaky test count
- Bugs found count

### `/repos/:id/health` — Test Health
- Table: Stable / Flaky / Broken tests
- Filter by status

### `/repos/:id/coverage` — Coverage Map
- Routes with tests vs. uncovered routes
- Missing coverage highlighted

### `/repos/:id/trends` — Trend Charts
- Quality score trend (90 days)
- Pass rate trend (30 days)
- Flaky test trend (30 days)

**Charts:** Use Recharts (LineChart, AreaChart, BarChart, PieChart).

### `/repos/:id/risk` — Risk Analysis
- Routes sorted by risk score
- Critical path health section

---

## Nightly Aggregation Job

```typescript
// BullMQ cron job: every night at 2 AM
const analyticsQueue = new Queue('analytics');
analyticsQueue.add('nightly-aggregation', {}, {
  repeat: { pattern: '0 2 * * *' }
});
```

Worker processes:
1. Aggregate yesterday's test runs → `test_metrics_daily`
2. Recalculate flakiness for all tests → `test_health`
3. Update route coverage → `route_coverage`
4. Compute quality score → `repository_metrics`
5. Store daily snapshot → `quality_history`
6. Check alert thresholds → `alerts`

---

## Multi-Tenant Safety

Every query must include `WHERE org_id = ?` or `WHERE repoId IN (user's repos)`.

Never cross tenant boundaries.

---

## Verification Plan

- Seed database with 30 days of synthetic test run data
- Verify flakiness detection classifies correctly
- Verify quality score calculation
- Check chart rendering with real data
- Verify weekly email generation
- Test alert triggers
