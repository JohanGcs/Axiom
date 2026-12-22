# Data model — Axiom

Modelo lógico relacional para PostgreSQL. Antes de A-003 generar migraciones SQL revisables, tipos cliente y tests de RLS. No son tablas ya creadas.

## Convenciones

- PK uuid generado por DB; `user_id uuid not null` FK auth.users para recursos privados; `created_at, updated_at timestamptz`, `version int default 1` donde editable.
- Instantes de calendario UTC con timestamptz; zona IANA en perfil / origen; fechas sin hora como date. No usar timestamp sin zona para instantes.
- Intervalo [start_at, end_at): start < end, adyacencia válida. Minutos enteros positivos con límites razonables. Texto normalizado y longitudes máximas (título 160, notes 5000); inputs validados.
- Composite unique (user_id,id) y FKs compuestas para impedir relaciones entre cuentas. RLS por operación; FKs y checks son complementos, no sustitutos.
- Soft archive para tareas/proyectos/áreas mientras tengan historial. Eliminación física solo mediante flujo explícito y coherente; hard delete de cuenta borra datos propios y secretos.
- No guardar información de salud ni ubicación precisa; seed solo sintético.

## Entidades y relaciones

| Tabla | Campos relevantes | Restricciones y relaciones |
|---|---|---|
| profiles | user_id, locale es/en, timezone, theme, planning_revision bigint | un perfil por usuario; tz válida; rev ≥ 0 |
| preferences | user_id, work windows JSON validado, buffer_min, max_daily_planned_min, energy_windows opcional, widget config, notification config, version | una por usuario; ventanas semanales locales sin cruces; límites |
| areas | id, user_id, name, color, icon, archived_at | nombre no vacío, único por usuario activo (case-insensitive recomendado) |
| projects | id, user_id, area_id nullable, title, description, status active/completed/archived, target_date | área propia; estado no deriva automáticamente de todas las tareas |
| tasks | id, user_id, area_id nullable, project_id nullable, title, notes, status, priority, estimated_min nullable, remaining_override_min nullable, due_kind none/date/datetime, due_date nullable, due_at nullable, splittable, min_session_min, completed_at, external_source_id nullable, has_local_deadline_override bool default false | due_kind exclusivo; si splittable min ≤ estimate cuando existe; proyecto/área coherentes; FK propia; en importadas due_kind representa deadline efectivo, nunca source_scheduled_date |
| availability_overrides | id, user_id, local_date, windows JSON | ventanas para fecha específica prevalecen sobre semana |
| calendar_events | id, user_id, source manual/google, title, start_at/end_at nullable, all_day_start/all_day_end_exclusive nullable, source_timezone, area_id nullable, external_source_id nullable, state active/cancelled, last_synced_at | evento con instantes o rango de fechas exclusivo; Google read-only; timestamps normalizados para motor |
| time_blocks | id, user_id, task_id nullable, type task/protected, start_at, end_at, source manual/planner, proposal_id nullable, locked bool, status active/cancelled | task block requiere tarea propia; protegido puede no tener tarea; proposal propio; bloquear por defecto tras aprobar; pasado conserva historia |
| schedule_proposals | id, user_id, horizon_start_date, days int, base_revision, algorithm_version, status draft/applied/discarded/stale/undone, generated_at, applied_at nullable, input_summary JSON, unallocated JSON, idempotency_key nullable | días 1–7; snapshot revisado; no muta calendario al crear |
| proposal_blocks | id, user_id, proposal_id, task_id, start_at, end_at, reason_code, reason_params JSON, applied_block_id nullable | referencias propias; bloque aplicado identificable para undo |
| focus_sessions | id, user_id, task_id nullable, area_snapshot_id nullable, status active/paused/completed/cancelled, started_at, last_resumed_at nullable, active_seconds bigint, ended_at nullable | índice único parcial active/paused por usuario, segundos ≥ 0, al finalizar conservar snapshot para Insights |
| focus_segments | id, user_id, focus_session_id, start_at, end_at nullable | segmentos de tiempo activo; a lo sumo un abierto por sesión activa; no solapar; pause/finish cierran segmento; agregación por día |
| external_connections | id, user_id, provider, account_label, selected_resource_ids, scopes, state, last_success_at, sync_error_code | metadata sin tokens; no contenido de Google en log; operación conexión/desconexión de servidor |
| external_credentials (private schema) | connection_id, user_id, ciphertext, nonce, key_version, expires_at | no acceso desde anon/authenticated API; clave fuera DB; server only; nunca exportar |
| external_items | id, user_id, connection_id, kind calendar_event/google_task, resource_id, external_id, etag, updated_at_provider, source_state, source_title, source_scheduled_date, source_deadline_date | unique (connection,kind,resource,external_id); source fields separados de overrides locales |
| sync_cursors | connection_id, resource_id, token, last_success_at | unique por recurso y estrategia; private/server; no token en UI |
| notifications | id, user_id, event_type, dedupe_key, resource_type/id, scheduled_at, read_at nullable, created_at | unique (user_id,dedupe_key); mensajes derivados de claves y datos propios |

Pos-v1 `push_subscriptions`, `routines`, `goals` y ampliación de historial no son necesarios para v1. No materializar tablas por anticipado. Evitar almacenar cuerpo bruto de Google si no se usa.

## Relaciones

```mermaid
erDiagram
  PROFILES ||--o{ AREAS : owns
  PROFILES ||--o{ PROJECTS : owns
  AREAS o|--o{ PROJECTS : categorizes
  AREAS o|--o{ TASKS : categorizes
  PROJECTS o|--o{ TASKS : groups
  PROFILES ||--o{ TASKS : owns
  TASKS ||--o{ TIME_BLOCKS : planned
  TASKS o|--o{ FOCUS_SESSIONS : measured
  FOCUS_SESSIONS ||--o{ FOCUS_SEGMENTS : contains
  PROFILES ||--o{ CALENDAR_EVENTS : owns
  PROFILES ||--o{ SCHEDULE_PROPOSALS : owns
  SCHEDULE_PROPOSALS ||--o{ PROPOSAL_BLOCKS : suggests
  TASKS ||--o{ PROPOSAL_BLOCKS : references
  PROFILES ||--o{ EXTERNAL_CONNECTIONS : connects
  EXTERNAL_CONNECTIONS ||--o{ EXTERNAL_ITEMS : imports
  PROFILES ||--o{ NOTIFICATIONS : receives
```

## Reglas de integridad

1. Crear/editar tarea asociada a proyecto hereda área del proyecto cuando no se especifica; si ambas áreas definidas difieren, pedir corregir; cambiar área de proyecto requiere actualizar tareas coherentemente en transacción o rechazar.
2. Cierre de tarea no borra foco ni bloques pasados. Los futuros quedan visibles para que usuario los libere y se excluyen de nuevas propuestas de esa tarea.
3. `remaining_override_min` se ajusta explícitamente por usuario (null = estimated_min); sesiones no descuentan automáticamente. Para planificar, restar minutos de bloques activos futuros que terminan antes de plazo y dentro del horizonte; duración restante nunca negativa; informar cobertura más allá del horizonte separadamente. Los minutos fuera de ventanas o después del plazo no cuentan como cobertura válida.
4. Si evento externo eliminado, marcar cancelado; no borrar tareas ni sesiones. Si Google Tasks se elimina, mantener historial y decidir desvincular explícitamente; excluir de propuesta mientras fuente retirada y no convertida a local.
5. Puede existir conflicto entre compromisos fijos/protegidos importados o editados. El motor toma unión de ocupación. Los bloques nuevos manuales/aprobados de tarea no pueden invadirla.
6. Propuesta aplicada crea bloques de fuente planner con proposal_id; modificación posterior incrementa version; undo solo si todos conservan estado/versión inicial y no se pierde historial de foco.
7. Ventanas semanales se interpretan en zona del usuario; evento all-day según date+zona de origen, no como medianoche UTC. Deadline date en zona de usuario al planificar. Cambio de zona invalida propuestas.
8. Índices: tasks(user_id,status,due_at), events(user_id,start_at,end_at), blocks(user_id,start_at,end_at), focus(user_id,started_at), external unique y notification(dedupe key). Evaluar EXPLAIN con datos de prueba.

## Migraciones y seed

A-003 perfiles/auth/RLS, A-004 áreas/proyectos/tareas, A-005 calendario y revisión, A-007 propuestas, A-008 focus, A-009/A-010 external connections, A-011 notifications. Seed con cuentas ficticias, horarios y tareas; nunca exportar calendario real. Cada migración trae test y estrategia de restauración (no ejecutar reset contra producción).

## Exportación

JSON `schemaVersion, exportedAt, timezone, profile, areas, projects, tasks, events, timeBlocks, focusSessions, focusSegments, preferences, notifications` y metadatos públicos de fuente necesarios; sin tokens, secret keys, cursor ni payload bruto. Importación de JSON pos-v1.
