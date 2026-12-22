# Security & Privacy

Axiom handles private personal schedules and tasks. Public source code may be inspected by anyone; the hosted instance and user data must remain private by default. This is a security design baseline, not proof of security or compliance.

## 1. Threat model and controls

| Threat | Control / verification |
|---|---|
| Broken access control / IDOR | Server verifies identity from session, scopes queries; owner_id derived server-side. RLS for every private table and action; composite FK prevents cross-user associations. Tests with users A/B and anonymous for read/write/export/plan. |
| OAuth hijacking or CSRF | State bound to session, PKCE, exact registered redirect URIs, safe return paths; secure/HttpOnly/SameSite session cookies where supported; validate request origin/CSRF as appropriate to framework. Never put tokens in URL logs. |
| Token exposure | Private schema restricted server credentials; encrypt refresh tokens with authenticated encryption (review implementation and key mgmt), unique nonces/key version, secret stored separately; rotate/revoke. Never expose service role/secret to browser or build output. |
| XSS/injected user content | Render text safely; no raw HTML from task notes or imports; sanitize any explicitly allowed rich content. CSP and security headers after compatibility check. |
| SQL injection | Parameterized queries/RPC; no concatenation of untrusted SQL; validated inputs and bounded requests. |
| Race conditions | version checks, planning revision lock, transaction; conflict tests. |
| Leaking data via cache/logs | no-store private responses; no persistent private SW cache; clear client state on logout; redacted logs; synthetic fixtures and screenshots. |
| Abuse / quota exhaustion | auth required, limit payload/ranges, rate-limit heavy endpoints with feasible mechanism, throttle Google sync, no paid usage auto-enabled. |
| Dependency compromise | lockfile, minimal dependencies, review install scripts and licenses, automated dependency scanning; patch high-risk findings before release. |
| Data loss | reviewed migrations, export/backups, recovery rehearsal in test environment; undo only when safe. |
| Secrets in git | .env.local and credentials ignored; .env.example placeholders only; scan commits and CI; rotate immediately if exposed (deleting file alone is insufficient). |

## 2. Identity and authorizations

Initial hosted deployment invite/allowlist only. Multiple users supported structurally, not necessarily registration enabled. Anonymous public demo is separate read-only data with synthetic fixtures, or video/screenshots; no shared production account. Decide sign-in method in ADR-004 before setup. Use provider-maintained Auth instead of custom password hashing or homemade session system. Server-side session validation and access checks on each mutation.

RLS policy intent: authenticated SELECT/DELETE existing row user_id=auth.uid(); INSERT WITH CHECK; UPDATE using existing owner and checking new owner. Deny all anonymous access to personal tables. Server-only secret tables not exposed to API; service role bypasses RLS and must not serve untrusted user-derived broad queries. Use same ownership checks on authorized RPC as in UI. SQL views/functions reviewed for permission behavior. Tests must fail if cross-user access succeeds.

## 3. Data and user controls

- Store only fields for product use. No health, location, banking, or personal documents required.
- Consent UI identifies what Google reads, how often, that no writes occur, where tokens are held, and how to disconnect. Link privacy notice before inviting others.
- Disconnect revokes access if supported; delete secrets and invalidate sync cursors. Let user choose treatment of imported records; avoid deleting their unrelated local data.
- Export JSON excludes tokens, private secrets, internal keys and other accounts; response private/no-store.
- Delete account with fresh authentication and explicit confirmation; revoke external credentials where possible, then delete owned rows and auth account with audited owner-scoped server operation. If third-party revocation fails, inform user and instruct provider-side revocation. Document backup retention/provider behavior rather than promising instant erasure from all backups.
- No third-party behavioral analytics or AI providers in v1 unless reviewed and approved. No sending personal task text to LLM.
- Deploy HTTPS and secure cookies; browser notifications generic by default, no sensitive calendar details on lock screen.

## 4. Environment variables (proposed)

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
APP_BASE_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_TOKEN_ENCRYPTION_KEY=
# privileged server-only Supabase secret, only if needed for restricted ops:
SUPABASE_SERVICE_ROLE_KEY=
```

Exact names/keys verified against official SDK docs in bootstrap. Public URL/publishable key is not privileged; RLS mandatory. Secrets in local env and hosting secret settings. Never commit .env.local. Use CI test-only secrets or local test DB; avoid production credentials in pull request workflows. VAPID keys only if Web Push ADR approved.

## 5. Release gates

- No sensitive data in repository/history/assets/build artifacts.
- Test anonymous and second-user access on all tables, endpoints, exports and proposals.
- Verify sign-out, expired credentials, origin/callback checks and Google revoke.
- Verify no private offline/cache content after logout/account switch.
- Verify app cannot silently exceed budget, or enable expensive services.
- Review dependencies, migration recovery, rate limits and known vulnerabilities. Block release on exploitable high-impact findings.
- Document data sources, privacy notice, deletion procedure and remaining limitations.

Not a legal/compliance assessment; if product becomes public at scale or monetized, seek privacy/legal review, especially provider API terms and user data obligations.
