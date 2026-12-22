# Axiom

A personal productivity system for turning tasks, commitments and goals into realistic, explainable schedules.

**Status:** Product specification — implementation has not started.

Axiom is designed for personal use first, with a responsive web application and installable PWA experience. The planned scheduling engine respects fixed events, deadlines and protected time while keeping the user in control.

## Planned capabilities

- Daily overview, areas, tasks, projects and calendar.
- Explainable scheduling proposals and conflict detection.
- Focus sessions and actionable insights.
- Google Calendar and Google Tasks read-only import.
- In-app widgets and reminders; optional browser notifications.
- English and Spanish, light and dark themes.

## Engineering direction

TypeScript, Next.js, React, PostgreSQL, Supabase Auth, automated testing with Vitest and Playwright, CI with GitHub Actions. The architecture and service choices will be verified during bootstrap.

## Documentation

Start with [START_HERE.md](START_HERE.md), then explore the [product requirements](docs/product/PRD.md), [architecture](docs/architecture/ARCHITECTURE.md), [scheduling engine](docs/architecture/SCHEDULING_ENGINE.md) and [roadmap](docs/project/ROADMAP.md).

## Roadmap and quality

The first release targets a usable personal planning workflow rather than a collection of disconnected modules. Tests, accessibility and security are part of the implementation criteria.

## License

Open-source distribution is intended. License selection is pending owner approval. No license is granted by this draft README.

## Author

Johan Camilo Garavito Hormaza — [GitHub](https://github.com/JohanGcs).
