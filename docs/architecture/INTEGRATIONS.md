# Integrations, PWA and Notifications

## 1. Boundary principles

Axiom's native tasks, events, scheduler and focus work without external services. Connections are individually opt-in; use minimal read-only scopes, separate from sign-in. No external writes in v1. Never obtain access without user-triggered OAuth authorization.

## 2. Google Calendar

Goal M2: read selected calendars and events as immutable busy commitments in Axiom.

1. Configure Google Cloud project, redirect origins and OAuth consent screen; register test user(s). Use server-side authorization code flow with state/PKCE and secure cookie; token exchange and refresh in server-only adapter. Check exact scope IDs in official docs at implementation. Use identity login separately, avoid escalating sign-in scopes.
2. Show chosen calendar list and source/account, allow inclusion/exclusion. Fetch selected calendars with documented paging. Import timed and all-day events, recurrence instances/exceptions, canceled/deleted and transparency/busy status according to documented Google semantics. Transparent events visible but not blocking unless user chooses.
3. For first v1 implementation, simplest safe bounded-window fetch with explicit range (e.g. 30 days behind / 90 days ahead, covering 7-day planner horizon), paginated, full reconciliation within scope. Stage results before replacing snapshot; no deletions on failed/partial fetch. Maintain external ID per calendar/recurrence instance; idempotent upsert, preserve unrelated sources. Show sync coverage and stale state; never treat uncovered date as definitely free. 
4. Optional later incremental sync: use consistent compatible query params, page until final sync token, record deletion, invalid token HTTP 410 -> rebuild only affected imported source snapshot. Do not mix incompatible time filters with syncToken. Independent adapter test before enabling.
5. Sync on explicit button and optionally throttled when user opens app. Show last successful sync and errors; if stale, display warning before generate/apply. Do not promise real-time or continuous background polling in free tier.
6. Disconnect: revoke token where possible, remove credentials, allow remove imported upcoming events or retain detached local read-only snapshot after explicit choice; invalidate proposals and show coverage. Historical references preserved if needed. External user revokes access: display reconnect, no repeated retries.

## 3. Google Tasks

Goal M2: read selected task lists with source/provenance badges and optional local planning attributes. La API distingue `due` (día programado) de `deadline.date` (fecha límite separada, si existe). Ambos son fechas sin hora en este contrato. No confundirlos ni inferir una hora. 
- Import title, notes (if enabled), scheduled date (due), actual deadline (deadline.date when complete), completion status, identity and update timestamp. If deadline is absent, leave Axiom deadline unset unless user explicitly chooses a local deadline override; show scheduled date separately. A partial date is displayed as unsupported, not guessed. Map completed to local done for source state; do not map unknown states silently.
- Imported task title/scheduled date/source deadline/status reflect source and are read-only within Axiom; local estimated duration, priority, area/project, optional local deadline override and planning settings are independently editable. To make full local editable copy, explicitly detach with confirmation; never write to Google.
- Completion of an imported task in Axiom is local "worked on" (Focus/progress), not a Google completion. Link user to source to complete; refresh reflects it. No deceptive checkbox for imported completion. 
- Full paginated reconciliation for selected list; include completion/deletion/hidden cases as supported, distinguish not fetched from deleted. If source removed, mark withdrawn, exclude future planning until detached, preserve sessions and ask before release of future blocks.
- Track unique connection/list/task ID, source timestamp/etag when supplied. Preserve local estimates on remote metadata changes. Use rate-limit handling and manual retry. For API fields unavailable, disclose limitations.

## 4. Authentication / authorization limitations

A personal Google external OAuth app in Testing may receive refresh tokens expiring after seven days (depending on scopes); production and broader distribution may require Google verification/review. Do not assume public app can access user data indefinitely. Implement reconnect states, plan manual mode, review OAuth terms and privacy disclosures before expanding beyond owner. Provider tokens stored encrypted server-only, never in public client environment or logs. No broader Drive/contacts/calendar-write scopes. See SECURITY.

## 5. PWA and offline

- manifest name/short_name, standalone display, start_url /today, scope, theme/background, original icons 192/512 and maskable as needed. Serve HTTPS in production (localhost for dev).
- Service worker caches only versioned static public assets and an offline shell with no private content. Do not cache authenticated HTML, JSON, cookies, Google responses or persisted user data in v1. Network-first for app routes; clear private state on sign-out and switch account. No queued offline writes; user sees retry and unsaved status.
- Browser-specific install support: show install instructions only when relevant and provide normal web link otherwise. Test Windows, Android (Chrome/Samsung Internet if supported) and tablet; desktop browsers differ. No claim of native apps or system widgets.
- Cross-device sync is through server persistence; on reload/focus/reconnect fetch fresh state; version conflicts surface. PWA installation is not same as offline sync.

## 6. Widgets and notifications

**Mandatory v1:** Today widgets and in-app notification inbox: deadline radar transitions, upcoming deadline alerts, conflicts, focus completion. Settings toggle each class, mute all, choose lead times, mark read. Dedupe by user/event/resource/due version; link to authorized route. Generate/check due notices on app load/focus and periodic checks while active; record read state in DB. Language chosen at render time using message keys.
**Should v1:** user-initiated browser permission request after explanation; feature detection, denial fallback; notification while app running, using appropriate service worker/browser APIs, generic privacy-preserving text by default. Focus completes based on timestamp even if timer callback is delayed. No delivery guarantee while app closed; indicate exact limitations in Settings and README.
**After v1 / stretch:** Web Push with VAPID keys and per-device subscription, server-side due job with bounded frequency, idempotency, expired endpoint cleanup, quiet hours by IANA zone and opt-out/delete. Requires reliable job runner and provider quotas. Investigate free tier, device support and permissions. If infeasible do not fake background reminders; preserve in-app fallback.
**Not in v1:** widgets on Android home screen, widgets in Windows OS, native app alarms, push despite denied permission.

## 7. Fault tolerance and test matrix

- 401/invalid_grant: status requires reconnect. 403 permission: explain and disable connection. 429: respect Retry-After/backoff with jitter and max retries. 5xx/network: retain last good snapshot and show stale label. Never force rapid retries.
- Paginated import partially fails → do not mark unseen records deleted; retry from stable snapshot. All-day event and DST; recurrent instance updates/cancel; overlapping source events; account disconnect; missing source scope.
- API mocks and synthetic fixtures in automated tests. Real Google smoke test owner-triggered and private; do not publish tokens or titles. Disconnect/revoke after testing if no longer needed.
