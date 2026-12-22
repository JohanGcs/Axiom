# Official references and verification notes

Reviewed public official references on 2026-12-21 for constraints below. These are starting points, not pinned API contracts; re-check before implementing since providers and frameworks change. Proposed stack versions/licenses not audited in this package.

- [Google Calendar — synchronization](https://developers.google.com/workspace/calendar/api/guides/sync): sync tokens require compatible consistent queries, pagination and handling invalid tokens. Start with bounded reconciliation; use incremental sync only after testing.
- [Google Tasks REST — task resource](https://developers.google.com/workspace/tasks/reference/rest/v1/tasks): the legacy `due` field is the scheduled day without time, not necessarily a deadline. The current reference describes separate `deadline.date` without time; preserve distinction, verify field availability and partial dates before release.
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2): external OAuth apps in Testing can have refresh tokens that expire after seven days for non-basic scopes. Build reconnect handling; review consent/verification requirements before broader use.
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security): use authenticated owner policies for each operation, explicit checks and tests; never expose privileged credentials.
- [Supabase free project pausing](https://supabase.com/kb/faqs/platform/free-project-pausing) and [pricing](https://supabase.com/pricing): free projects can pause after low inactivity; budget and availability must be monitored, not guaranteed.
- [Vercel Hobby](https://vercel.com/docs/plans/hobby) and [terms](https://vercel.com/legal/terms): free-tier personal/noncommercial use and resource limits; do not assume future commercial hosting is free.
- [MDN PWA — offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation): browser capabilities vary; push requires permissions and server-side delivery; service worker cannot serve as guaranteed alarm clock.

Official docs to consult during bootstrap (not independently audited for exact versions here):
- https://nextjs.org/docs
- https://supabase.com/docs
- https://playwright.dev/docs/intro
- https://vitest.dev/guide/
- https://fullcalendar.io/docs
- https://www.w3.org/TR/WCAG22/
- https://docs.github.com/actions
- https://platform.openai.com/docs (if considering optional API later)

No mandatory paid API, no cloud accounts created, no package installed, no claim of trademark availability or test execution.
