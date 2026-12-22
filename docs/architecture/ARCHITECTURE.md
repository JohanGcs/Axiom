# Architecture — Axiom

## 1. Decisiones base

Monolito modular full-stack TypeScript con Next.js (App Router), React y PostgreSQL a través de Supabase. Frontend responsive/PWA. Auth de Supabase; API / use cases en servidor Next.js. Un repositorio, un despliegue de app, una base de datos. No microservicios, Redis, cola dedicada ni LLM en v1.

El stack es una baseline propuesta, no una instalación validada. En A-001 seleccionar versiones estables compatibles con Node LTS, auditar licencias y pin de lockfile. No elegir versiones "latest" en production sin verificación.

| Área | Propuesta |
|---|---|
| Runtime/paquetes | Node LTS compatible, npm, package-lock.json |
| UI | React, Next.js, Tailwind, shadcn/ui (componentes versionados), Lucide |
| i18n | next-intl o catálogo equivalente, tras verificar integración |
| Calendario | FullCalendar core/free plugins o alternativa compatible; sin plugins premium |
| Fechas | biblioteca timezone-aware (Luxon o equivalente) tras ADR |
| DB | PostgreSQL, Supabase SQL migrations y cliente tipado |
| Auth | Supabase Auth (Google sign-in o email según ADR), SSR cookies oficiales |
| Validación | Zod en límites cliente/servidor |
| Charts | Recharts o alternativa accesible |
| Testing | Vitest, Playwright, SQL/RLS integration, axe-core opcional |
| CI | GitHub Actions (sin secretos reales; local test DB/fixtures) |
| Deploy | Vercel Hobby + Supabase Free si términos/cuotas adecuados; ejecución local sin facturación |

## 2. Límites de módulos

```mermaid
flowchart TD
    A[Web / PWA responsive] --> B[Next.js UI + API]
    B --> C[Application services]
    C --> D[Pure domain scheduling]
    C --> E[User-scoped repositories]
    E --> F[(PostgreSQL + RLS)]
    B --> G[Supabase Auth]
    C --> H[Google adapters]
    H --> I[Google Calendar / Tasks]
    C --> J[Notification service]
    J --> F
```

Dominio: tareas, proyectos, intervalos, calendario, propuestas, foco, estadísticas; reglas de negocio sin dependencias UI/DB. Application: casos de uso, auth/ownership, transacciones, validación, conflictos y adapters. Infrastructure: persistencia, OAuth, reloj y proveedores externos. Presentation: interfaces, catálogos, formularios, rutas.

Dependencias apuntan hacia el dominio: UI → casos de uso → contratos/domain; infrastructure implementa contratos. La UI no calcula un plan definitivo ni escribe directamente a tablas de propuestas. Toda mutación crítica entra por servidor y la DB aplica RLS más invariantes atómicas.

## 3. Estructura evolutiva

```text
axiom/
├── src/
│   ├── app/                 # routes, layouts, server boundaries
│   ├── components/ui/       # design system
│   ├── components/layout/
│   ├── features/            # today, tasks, calendar, projects, planner, focus, insights
│   ├── domain/              # pure models, invariants, scheduling
│   ├── application/         # use cases, ports, contracts
│   ├── infrastructure/      # database, auth, google adapters
│   ├── i18n/                # en/es messages
│   └── lib/                 # utilities with explicit responsibility
├── tests/                   # integration + e2e (unit tests near source or tests/unit)
├── supabase/migrations/
├── public/                  # static icons & safe shell
├── .github/workflows/
├── docs/
├── AGENTS.md
├── README.md
├── .env.example
└── package.json
```

Crear directorios solo al implementar su primer uso. Configuración de desarrollo, pruebas, producción separada. Fixture local sintética; usar Supabase CLI/Docker local o entorno dedicado de pruebas autorizado, no datos reales.

## 4. Contratos de aplicación orientativos

Implementar Route Handlers / API JSON para límites claros; server actions permitidas para formularios si respetan los mismos servicios y esquemas. No duplicar lógica. Prefijo /api/v1 para API expuesta; no prometer API pública estable hasta v1. 

| Método + recurso | Resultado |
|---|---|
| GET /api/v1/today?date=YYYY-MM-DD | resumen, timeline, tareas y capacidad |
| GET/POST /api/v1/areas, /projects, /tasks | list/create, paginación y filtro acotados |
| PATCH/DELETE /api/v1/tasks/:id (equiv. areas/projects) | editar/archivar según reglas con expectedVersion |
| GET /api/v1/calendar?from=&to= | vista de intervalo con eventos y bloques |
| POST/PATCH/DELETE /api/v1/blocks[/id] | gestión de bloques locales, validación colisiones |
| POST /api/v1/plans | propuesta sin mutar calendario; {fromLocalDate, days, preferencesVersion} |
| GET /api/v1/plans/:id | bloques, motivos, capacidad y snapshot versionado |
| POST /api/v1/plans/:id/apply | expectedRevision, idempotency key; transacción |
| POST /api/v1/plans/:id/discard, /undo | estados y revertir solo bloques intactos |
| POST /api/v1/focus/start, /:id/pause, /resume, /finish, /cancel | transición atómica, duración |
| GET /api/v1/insights?from=&to= | agregados con unidad y zona |
| POST /api/v1/integrations/google/connect, /sync, /disconnect | consentimiento y sincronización acotada por usuario |
| GET/OAuth callback | estado/PKCE verificado, token never exposed, redirect permitido |
| GET /api/v1/notifications, PATCH /:id | leer y marcar leído |
| GET /api/v1/export | JSON propio versionado, descarga no cacheable |
| DELETE /api/v1/account | reauth y confirmación, job/estado si necesario |

Nombres exactos de endpoints son propuestas, no contratos implementados. Route handler verifica sesión; Zod parsea body/query; user_id viene de sesión. Respuesta error {code, message, fieldErrors?, requestId?} con claves localizables, sin datos internos. Códigos: 400/422 validación, 401 sin sesión, 403 acción no permitida, 404 recurso ajeno/inexistente, 409 conflicto versión/plazo, 429 rate limit, 503 dependencia no disponible.

## 5. Concurrencia y consistencia

- DB source of truth; cliente refresca queries tras mutación, al enfocar pestaña/reconectar y por botón. No websockets requeridos en v1.
- Cada recurso editable tiene version int; UPDATE/DELETE usa expectedVersion y cuenta. Conflictos explícitos con recarga, no last write wins silencioso.
- Todas las mutaciones de tareas/calendario/disponibilidad que afectan capacidad incrementan planning_revision por cuenta. Propuesta lleva revisión y snapshot de reglas.
- Aplicación manual y planificador comparten transacción y bloqueo del mismo registro de revisión por usuario. Releer estado relevante antes de insertar. No permitir que dos aprobaciones simultáneas creen intersecciones. Importaciones adquieren bloqueo al materializar cambios, pero no eliminan compromisos; pueden detectar conflictos externos.
- Implementar transacciones atómicas mediante función SQL/RPC con permisos mínimos y validación de auth.uid()/ownership y RLS; si se requiere función privilegiada, justificar, fijar search_path y aplicar pruebas específicas. No asumir que varias llamadas Supabase REST equivalen a una transacción.
- Para focus: estado único activo/pausado por usuario; índice único parcial y transitions server-side. No confiar en timer local.

## 6. Rendimiento / operación

- Consultas por usuario y rango, índices compuestos; paginación límite inicial 50/100; planner 100 tareas elegibles en horizonte 1–7 días; exceso se reporta antes de planificar.
- Server-rendering para shell y vistas donde aporta, componentes cliente para interacción; no cargar calendarios o gráficos fuera de sus vistas necesarias.
- Logs estructurados requestId, tipo de acción, error code, duración. Sin títulos, emails, tokens ni contenidos de calendario.
- CI: instalación reproducible, lint, typecheck, unit, integración con DB de prueba, E2E y build.
- README final: setup exacto, env placeholders, migraciones, tests, deploy, limitaciones, demos. Revisión de quotas antes de release; sin proveedor obligatorio para camino manual.
