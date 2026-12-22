# Testing strategy

Purpose: demonstrate both Software Engineering and QA Automation. Adapt skills from EPAM to TypeScript; use new projects and synthetic fixtures, not proprietary course material.

## Pyramid and tooling

| Layer | Tools proposed | Coverage |
|---|---|---|
| Domain unit / property | Vitest; fast-check candidate | interval algebra, planner invariants, task status, deadline/DST, focus durations, aggregation |
| Component | Testing Library + Vitest where useful | forms, errors, localization, keyboard interactions, permission states |
| Integration | isolated Supabase/Postgres, SQL tests, API tests | auth, RLS, transactions, concurrency, persistence, data integrity, OAuth adapter mocks |
| E2E | Playwright | actual browser auth and complete critical workflows; desktop + mobile profiles |
| Accessibility | axe-core plus manual keyboard and screen-reader | critical pages and dialogs |
| Visual / performance | screenshots, measured benchmarks | layouts, both languages/themes, planner 100 tasks, network latency |

Use unit tests for pure functions; avoid making slow E2E prove low-level logic. Tag smoke and full suites. Tests must use injected clock and deterministic data; no real Google account, no prod DB, no arbitrary sleeps. Page Object Model or focused components only if they genuinely improve readability.

## Traceability matrix (minimum)

| Suite | RF | Stories / cases | Primary evidence |
|---|---|---|---|
| AUTH/RLS | 001,008,022 | US-001,007,019 | two users + anonymous, restricted sign-in, direct API ID attack, export, delete |
| CRUD | 002,003,004 | US-002–004 | validation, archive history, area/project owner, done/reopen |
| CAL | 005,006,016 | US-005,017 | edit, collision, adjacency, all-day, zone, overrides |
| TODAY | 007,020 | US-006 | empty, current time, toggle & persist widget |
| PLAN-UNIT | 010,012,017 | P01–P13,P15–P17,P19 | deterministic scheduler expected intervals, reasons, property tests |
| PLAN-INT | 011 | US-009,010, P14/P18 | reject/no writes, apply atomic, stale, dual apply, undo safety |
| GCAL | 013 | US-012 | pages, recurrence, cancellations, source dedupe, partial failure, token revocation |
| GTASK | 018 | US-013 | source date != deadline, local overrides, status sync, withdraw/detach |
| FOCUS | 009 | US-014 | pause, resume, reload, multi-device active conflict, cancel, midnight |
| METRICS | 014 | US-015 | planned vs actual, week boundaries, no empty-state misinformation |
| PWA | 015 | US-016 | manifest, install-compatible browser smoke, offline shell, no private cache |
| NOTIFY | 019,021 | US-018 | dedupe, read state, permission denied, generic notification, disabled class |
| COMMAND | 023 | US-020 | keyboard, focus restoration, owner search |
| I18N/A11Y | all | RNF-001/002/006 | no missing keys, E2E both languages, viewport checks, contrast/manual |
| PERF | all | RNF-009/010 | reproducible environment, actual p95 & benchmark measured not assumed |

## Specific cases

- Input validation: empty/long Unicode names, negative duration, impossible date, malformed IDs and JSON, invalid time windows and >100 eligible tasks; don't lose a valid edit on a failing field.
- Scheduler: overlap and exact adjacency; multiple busy events; expired/reaching deadline; unknown duration, split min and short final residual; clipping horizon; timezone/DST; capacity competition; overbooked existing blocks; protected intervals/buffers; failures atomic; deterministic sorting and no leakage between users.
- External integrations: read-only assertions (no mutation requests), paging, pagination error after partial data, revoked token, due vs deadline and absent dates, all-day, cancellation, occurrence identity, no duplicate; stale warning and manual fallback.
- Focus: multiple tabs start concurrently, pause timestamp, reload/resume, cancel, session overlaps; server clock injected/tested; duration actual excludes pauses.
- UI mobile: long titles, validation, screen rotation, keyboard navigation, scroll confined to calendar; click actions are functional; no dummy widgets.
- Data security: cross-account route, forged user_id, auth expired, CSRF, cache previous account, export leaks, privilege escalation under RLS, tests on RPC.
- Resilience: DB unavailable, retries, failed sync, slow network, stale edits, refresh errors; never say saved when not persisted.

## Scripts after bootstrap (names agreed)

```bash
npm ci
npm run lint
npm run typecheck
npm run test             # unit, noninteractive
npm run test:integration # local isolated DB, includes RLS
npm run test:e2e         # isolated app + Playwright
npm run build
```

These are proposed commands and will be implemented in A-001+; not runnable as this is specs only. Browser install and database setup documented from the verified toolchain. CI workflow: PR/push on main, Node pinned, npm ci, lint/types/unit/build, isolated integration suite and smoke E2E. Upload failure traces/screenshots only synthetic; retain short duration. Full E2E before release. Never use a production secret in fork PR. For free quota, optimize suite runtime, no scheduled expensive jobs without approval.

## Coverage and performance

Target ≥90% branch coverage in scheduling/interval core as an initial signal (not a guarantee of correctness); must cover all hard constraints and approval conflicts regardless of coverage percent. Baseline rest of code after meaningful features, avoid a vanity global target. Report test counts/coverage from actual run only. Benchmark local scheduler warmup and repeated 100-task scenarios; report hardware, input seed, p50/p95, date. UI/API target representative device plus network profile, measure request durations and bottlenecks. Avoid fake performance numbers.

## Definition of done / release checklist

- [ ] Issue acceptance fulfilled with reproducible verification.
- [ ] Unit/integration/E2E relevant tests run and pass; no skipped critical regression.
- [ ] lint, strict typecheck and build pass.
- [ ] RLS/authorization tests and no secret leaks.
- [ ] UI accessible, responsive, both locales, dark/light; empty/error/offline feedback.
- [ ] Data migrations reviewed and recovery verified in test.
- [ ] Performance measurements recorded against targets; limitations documented.
- [ ] Manual Google smoke if connected, permission/revoke tested.
- [ ] Manual physical devices smoke and installation behavior documented.
- [ ] README setup, demo with fictional data, screenshots, version tag, changelog, license after approval.

For every issue, include test report and commands in PR. No unverified claim of tests passing. Block release on core failures or unsafe behavior, not on cosmetic extras.
