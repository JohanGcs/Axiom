# Architecture Decision Records — initial baseline

Status **Accepted (product)** = user chose it. **Proposed** = engineering proposal to validate, not authorization to create services. Update ADR with actual chosen versions and date when approved.

| ID | Status | Context / decision / consequence |
|---|---|---|
| ADR-001 | Accepted (product) | Name Axiom, personal-first, responsive PWA, ES/EN, minimal, hybrid planner, open source intent, zero-cost target. Name availability unresolved. |
| ADR-002 | Proposed | Modular monolith Next.js/TypeScript vs Java+separate frontend: reduce operational overhead, broaden technical stack, shared types. Compromise: learn TypeScript; validate runtime/deps. |
| ADR-003 | Proposed | PostgreSQL/Supabase over localStorage or bespoke backend. Relational constraints, auth/RLS, multi-device persistence; service quotas and vendor dependency. Local test DB with migrations. |
| ADR-004 | Proposed | Invite-only deployment; choose Supabase Auth provider (Google sign-in separate from OAuth calendar permissions or email) after reviewing provider limits, delivery and callback security. No open signup initially. |
| ADR-005 | Proposed | Greedy deterministic scheduler first, no LLM; user approval and hard constraints. Not globally optimal; benchmark alternatives later if needed. |
| ADR-006 | Proposed | Native app not required; PWA static shell only offline; no caching user data, no offline write queue. Tradeoff no full offline; lower risk. |
| ADR-007 | Proposed | Google Calendar/Tasks read-only with bounded manual refresh. Avoid conflict/verification complexity of writes; stale UX. Google Tasks due separate from deadline. |
| ADR-008 | Proposed | Current focus timers based on persisted server timestamps and segments, not tick counts; single active session per user. |
| ADR-009 | Proposed | Vercel Hobby and Supabase Free for personal non-commercial development if terms fit; local fallback; no spending. Check quotas at setup/release and accept free-tier pauses. |
| ADR-010 | Pending owner | Open source license: MIT recommended for straightforward permissive reuse, but choose after reviewing dependencies and rights. No LICENSE in this spec. Code being visible is not the same as granting open-source license. Owner must approve before adding license. |
| ADR-011 | Proposed | In-app widgets and notices v1; opt-in browser notification foreground where possible, backend push pos-v1/stretch. PWA cannot promise native widgets or exact background alarms. |
| ADR-012 | Proposed | Layered architecture with user-scoped repositories, RLS and DB transaction/RPC for mutations affecting calendar. Version checks; use no arbitrary service-role writes. |

## Open questions to resolve before implementation or respective issue

1. Name/domain/trademark availability (before public branding). Repository name availability on JohanGcs not verified.
2. MIT vs another license and third-party asset/dependency licenses; owner approval. No branded copies of existing apps.
3. Which stable Node/Next/React/Tailwind/Supabase clients and calendar/date libs; use package compatibility docs, pin versions and lockfile. A-001.
4. Which auth option and how to restrict access; RLS policies reviewed before storing real data. A-003.
5. Exact planning defaults and actual user workflow: window/buffer/cap configurable; initial no assumed availability. Confirm during A-005/A-006.
6. Google Cloud OAuth scope/consent, calendar recurrence and task deadline fields; personal testing and verification constraints. A-009/A-010.
7. Verify installability and any device notification limitations, job scheduler free-tier constraints for a future push feature. A-011.
8. Confirm UI tokens, original logo and screenshots after first design prototype. 
9. If provider terms/quotas change, revise ADR and get approval before billing or switching.

## ADR-002 — A-001, 2026-12-22

Aceptada la base del monolito modular. Node 24.24.0, npm 11.21.3, Next.js 16.5.3 App Router, React y React DOM 19.3.1, TypeScript 5.9.3 estricto, Tailwind 4.3.5, Vitest 4.1.12 y ESLint 9.39.5. Versiones completas en package.json y package-lock.json. Catálogos planos ES/EN y negociación por Accept-Language sin prefijos de ruta. Lectura de cabeceras en servidor implica renderizado por solicitud.

ESLint 9 está fuera de soporte. Revisar la compatibilidad de eslint-plugin-import, eslint-plugin-jsx-a11y y eslint-plugin-react antes de actualizar a 10. Se desactivan las escrituras administradas de Next en AGENTS.md. Revisar actualizaciones manualmente. Las licencias directas son MIT y Apache-2.0. Antes de distribuir, revisar avisos y obligaciones de dependencias transitivas incluidas LGPL, MPL y CC-BY. ADR-010 y proveedores siguen pendientes.

## ADR-013 — A-002, 2026-12-22

V2 y Ejes aprobados. Geist 1.10.0 (OFL-1.1) y lucide-react 1.95.0 (ISC). Playwright 1.66.1 (Apache-2.0) y @axe-core/playwright 4.14.1 (MPL-2.0) solo en desarrollo. El servidor valida las cookies axiom-theme y axiom-language al renderizar. El navegador permite cambios sin recarga, incluso si no puede guardarlos. La clave local axiom-rail solo indica la preferencia de navegación. Sin sincronización de cuenta hasta A-003. El grupo (workspace) separa la navegación de las futuras rutas de acceso y no proporciona autorización.

## ADR template

- Title, date, status
- Context / problem
- Options and constraints
- Decision and reasons
- Positive and negative consequences
- Validation / reversal plan
