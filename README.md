# Axiom

A personal productivity system for turning tasks, commitments and goals into realistic, explainable schedules.

**Estado** — A-003 validado en local con cuentas sintéticas. Acceso por invitación y perfiles privados. Las siete vistas de productividad siguen en desarrollo.

## Desarrollo local

Usa Node 24.24.0 con npm 11.21.3. En Windows abre Git Bash en la raíz del proyecto. Para probar las cuentas necesitas Docker Desktop con WSL 2 operativo y el contexto Docker local. Consulta la [guía de Supabase local](supabase/README.md).

```bash
node -v
npm -v
npm ci --strict-peer-deps
npm run local:start
npm run local:env
npm run dev -- --hostname 127.0.0.1
```

Abre [Axiom local](http://127.0.0.1:3000/login). Sin Supabase puedes probar la interfaz pública omitiendo ambos comandos local. Sin sesión el espacio de trabajo redirige a /login. Detén el servidor con Ctrl+C.

En [Ajustes](http://127.0.0.1:3000/settings) confirma los cambios de tema, idioma y zona horaria. El perfil tiene prioridad sobre las cookies locales. El estado de la barra lateral sigue siendo propio del dispositivo.

Ejecuta `npm run lint`, `npm run typecheck`, `npm run test` y `npm run build`. Para probar la compilación con Playwright, instala el navegador con `npx playwright install chromium --only-shell` y ejecuta `npm run test:e2e`. La suite necesita el puerto local 3142 libre. Las capturas temporales de Ajustes en `test-results/` se reemplazan en cada ejecución. Para servir producción localmente usa `npm run start -- --hostname 127.0.0.1`.

Axiom is designed for personal use first, with a responsive web application and installable PWA experience. The planned scheduling engine respects fixed events, deadlines and protected time while keeping the user in control.

## Planned capabilities

- Daily overview, areas, tasks, projects and calendar.
- Explainable scheduling proposals and conflict detection.
- Focus sessions and actionable insights.
- Google Calendar and Google Tasks read-only import.
- In-app widgets and reminders; optional browser notifications.
- English and Spanish, light and dark themes.

## Engineering direction

Next.js App Router, React, strict TypeScript, Tailwind CSS, Vitest, Playwright, PostgreSQL, local Supabase Auth and GitHub Actions.

## Documentation

Start with [START_HERE.md](START_HERE.md), then explore the [product requirements](docs/product/PRD.md), [architecture](docs/architecture/ARCHITECTURE.md), [scheduling engine](docs/architecture/SCHEDULING_ENGINE.md) and [roadmap](docs/project/ROADMAP.md).

## Roadmap and quality

The first release targets a usable personal planning workflow rather than a collection of disconnected modules. Tests, accessibility and security are part of the implementation criteria.

## License

Open-source distribution is intended. License selection is pending owner approval. No license is granted by this draft README.

## Author

Johan Camilo Garavito Hormaza — [GitHub](https://github.com/JohanGcs).
