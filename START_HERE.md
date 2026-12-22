# Axiom — Inicio del proyecto
**Baseline de especificación 1.0 · 21 de diciembre de 2026**

El repositorio incluye la base de A-001. Consulta [README.md](README.md) para ejecutarla. Las secciones 2 y 3 conservan el proceso histórico de arranque. Los requisitos y criterios de aceptación son compromisos de alcance y las propuestas técnicas pendientes se validan antes de implementarlas.

## 1. Orden de lectura

| Documento | Función |
|---|---|
| [README.md](README.md) | Presentación pública inicial del repositorio |
| [AGENTS.md](AGENTS.md) | Reglas obligatorias para el agente |
| [Vision](docs/product/PRODUCT_VISION.md) | Problema, usuario y diferenciación |
| [PRD](docs/product/PRD.md) | Alcance y requisitos identificados |
| [User stories](docs/product/USER_STORIES.md) | Criterios de aceptación verificables |
| [Design system](docs/design/DESIGN_SYSTEM.md) | Identidad, pantallas, interacción y accesibilidad |
| [Architecture](docs/architecture/ARCHITECTURE.md) | Stack, límites y contratos |
| [Data model](docs/architecture/DATA_MODEL.md) | Entidades, relaciones, concurrencia |
| [Scheduling engine](docs/architecture/SCHEDULING_ENGINE.md) | Algoritmo, invariantes, ejemplos |
| [Integrations](docs/architecture/INTEGRATIONS.md) | Google, PWA y notificaciones |
| [Security](docs/engineering/SECURITY.md) | Controles y privacidad |
| [Testing](docs/engineering/TESTING_STRATEGY.md) | Matriz de pruebas y gates |
| [Roadmap](docs/project/ROADMAP.md) | Issues, dependencias y entregables |
| [Decisions](docs/adr/DECISIONS.md) | ADR iniciales y decisiones pendientes |
| [References](docs/REFERENCES.md) | Documentación oficial y límites de servicios |

## 2. Preparar el repositorio

1. Crea un nuevo repositorio llamado `axiom` en GitHub, público y sin archivos iniciales si vas a usar este paquete. No publiques datos personales, tokens ni calendarios reales. Que el código sea público no implica que los datos o el acceso a la instancia sean públicos.
2. Clónalo en tu PC, por ejemplo `C:\Users\johan\dev\axiom`. Extrae **el contenido** de este paquete en la raíz de ese repositorio (no anides otro directorio axiom).
3. Abre la carpeta raíz en Codex; comprueba que AGENTS.md está en la raíz. Lee primero los archivos de especificación. No hace falta crear todavía un proyecto Next.js.
4. Revisa los ADR pendientes: autorización de licencia, disponibilidad del nombre, proveedores y versiones. La licencia MIT es una recomendación; no se otorga todavía mediante este paquete. Hasta aprobar y agregar la licencia, no describas el repositorio como ya licenciado.
5. Haz el primer commit de documentación, si todo es correcto.

```bash
cd /c/Users/johan/dev/axiom
git status
git add AGENTS.md README.md START_HERE.md CODEX_FIRST_PROMPT.md docs/
git diff --cached --stat
git commit -m "docs: define Axiom product and engineering specification"
git push
```

Si el repositorio ya existe con contenido, revisa el diff antes de copiar o reemplazar archivos. No borres el código anterior.

## 3. Primera sesión con Codex

Pega [CODEX_FIRST_PROMPT.md](CODEX_FIRST_PROMPT.md) en una sesión que tenga acceso a la carpeta local. Pide solo análisis y plan del issue A-001. En la sesión siguiente, autoriza la implementación cuando apruebes su plan.

## 4. Qué construir primero

Foundation: una tarea real, guardada por un usuario autenticado, visible en sus dispositivos y planificable manualmente en un calendario. No comenzar con todo el dashboard, IA, Google o notificaciones. El motor de planificación vendrá sobre esa fundación.

## 5. Control del proyecto

- Trabaja por issue y commits significativos; revisa los cambios y pruebas antes de fusionar.
- Cada nueva decisión importante modifica el documento correspondiente y, si aplica, el ADR.
- Usa datos ficticios para demos públicas y tests.
- Reserva tiempo cada semana para aprender y entender lo implementado, no solo pedir más funcionalidades.
- La meta de 12 semanas es una estimación; si no cabe, recorta extras según el roadmap y conserva calidad, seguridad y el flujo de tareas/calendario/planificación.

