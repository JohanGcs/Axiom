# Roadmap — target 12 weeks

Planning estimate: 12–20 hours/week, ~144–240 hours over 12 weeks including learning, agent review and testing. Prioritize vertical slices; timebox external OAuth and PWA research. Owner reviews each milestone. Scope and estimates can change.

| Week | Issue | Objective & acceptance | Depends on |
|---|---|---|---|
| 1 | A-001 | Bootstrap repo: approved stack/runtime versions, strict TS, Next shell, i18n ES/EN placeholder catalog, lint/typecheck/unit/build scripts, .gitignore/env example, basic CI, actual results. No account or billing changes. | docs |
| 1–2 | A-002 | Design foundation: original tokens/theme, app shell desktop/mobile, route placeholders clearly unavailable, responsive + keyboard smoke. | A-001 |
| 2 | A-003 | Auth + schema/RLS: invite-only sign-in, profile/settings, migrations, test accounts. Two-user isolation tests before private data. | A-001 |
| 3 | A-004 | Areas/tasks/projects vertical slice: CRUD, ownership, validations, filters, archive and real persistence; US-002–004,007. | A-002,003 |
| 4 | A-005 | Manual calendar + Today: windows, fixed/protected/task blocks, versioning and capacity, Today widgets data basics; US-005–007,017. | A-004 |
| 5–6 | A-006 | Pure interval and scheduling core, test vectors P01–P13/P15–P17/P19 and property tests; benchmark. No DB mutation. | A-005 |
| 6–7 | A-007 | Planner UI/proposal/revision/apply/undo, transactional conflict checks, radar; P14/P18 and US-008–011. | A-006 |
| 8 | A-008 | Focus and actual time recording (US-014), weekly Insights (US-015) and real-data aggregates. | A-004,005 |
| 8–9 | A-009 | Google OAuth feasibility + Calendar read-only adapter, selection, sync states and private smoke. Block on approval for Google Cloud/auth config; manual fallback. | A-003,005 |
| 9–10 | A-010 | Google Tasks read-only sync + local estimates/overrides, scheduled day distinct from deadline, source withdrawal tests. | A-009,004 |
| 10–11 | A-011 | PWA manifest/offline shell, Today widget config, inbox alerts, browser notifications foreground when supported; export/delete. | A-005,007,008 |
| 11–12 | A-012 | Release hardening: accessibility, i18n, performance, security, physical devices, screenshots/docs, demo, deployment free-tier check and release tag only with owner approval. | all Must |
| pos-v1 | A-013 | Stretch: actual server Web Push if feasible, drag/drop polish, routines, enhanced optimizer. | v1 |

## Milestone gates

**M0 (end week 4):** fully manual flow: log in → create task/project → reserve time → see Today → edit across devices. Security tests pass. Can deploy personal test instance only with approval. No need for Google yet.

**M1 (end week 7–8):** scheduler proposes valid blocks, explains incomplete plans, respects hard constraints; apply/reject/revision/undo; tests and benchmarks. Axiom now differentiates itself.

**M2 (end week 10):** Focus + Insights; connected calendar/tasks if authorized and feasible (read-only), manual mode remains useful.

**M3 (end week 12):** installable PWA, widgets, notifications, account/data controls, validated design and core flows, documentation with evidence. Public repo / release after license approval; remove unused placeholders. Demo screenshots use fictional data. No paid services.

## Risk register

| Risk | Early mitigation / fallback |
|---|---|
| Learning Next/TypeScript while building | thin working slice + explanations; defer elaborate architecture and learn with reviews |
| Scope creep / visual polish consuming weeks | shared tokens, one dashboard; prioritize functionality not cosmetic animations |
| OAuth review/revocation/provider changes | research during A-001; bounded read-only sync, manual import/entry fallback; no external credentials in tests |
| Quotas / inactivity pause / hosting terms | verify free plans and personal noncommercial use at release; local recovery/export; do not enable billing |
| Calendar date and time errors | IANA zone + date tests + interval invariants, fixed injected clock |
| Plan conflicts and concurrent edits | atomic checks, revision tests, explicit review/undo; no autonomous mutation |
| Push with app closed not reliable | internal inbox first, foreground only in v1; actual push only after proven backend support |
| Quality loss via AI overgeneration | small tasks, review diffs, actual tests, acceptance criteria, human sign-off |

## Cut line

If behind: first omit command palette, drag/drop, foreground browser notification delivery (retain internal inbox), optional energy heuristics and extensive chart polish. If Google authorization is blocked, document feature as unavailable and keep adapter tests/manual data entry; do not fake integration. Keep auth/areas/tasks/projects/calendar/Today/planner/apply/focus/insights/PWA/widgets and data/privacy gates. If core can't be finished by deadline, ship smaller labeled pre-release rather than falsely tag v1.

## Kanban workflow

Backlog → Ready (acceptance, design & dependencies) → In Progress → Review (diff/tests/docs) → Done → Released. One issue/branch where possible. Example: branch feat/A-006-scheduler-core, commit `feat(planner): allocate tasks within valid time windows`. Types feat/fix/test/docs/refactor/chore; commit only on explicit approval as agent. Review PR even solo; link issue, checklist and test commands. Keep milestone review notes with decisions and known limitations.
