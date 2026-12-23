# Axiom — Design System & UX

## A-002 · V2 aprobada

La marca Ejes combina una A abierta y un eje horizontal, con el nombre axiom en minúsculas. El símbolo se dibuja en SVG en `src/components/brand.tsx`. Geist se sirve localmente. Los valores efectivos viven en `src/styles/tokens.css`. En oscuro se usa #C4A7FF para texto de acento y un borde interactivo más visible que el separador decorativo.

La barra mide 232 px o 68 px desde 1024 px. Entre 768 y 1023 px se usa la barra compacta con diálogo lateral. Por debajo de 768 px hay cuatro destinos y el menú Más. Hoy usa una casa en todos los tamaños. Ajustes es la vista funcional de esta entrega. El planificador solo tiene acceso directo por URL hasta incorporar sus entradas desde Hoy y Calendario. Los bocetos con datos de ejemplo describen entregas futuras.

## 1. Dirección visual

Minimalismo premium, con personalidad propia: superficie oscura casi negra, acentos violeta sobrios, tipografía precisa, bordes finos, espacios bien definidos y transiciones discretas. Inspiraciones de calidad: Linear / Raycast, pero no copiar diseños, activos ni pantallas propietarias.

- Marca elegida: **axiom** con el símbolo Ejes.
- En escritorio, navegar y decidir; en móvil, capturar y ejecutar; en tablet, revisar y editar mediante toque.
- Densidad de información equilibrada, sin tarjetas redundantes, gráficos decorativos ni métricas ficticias.
- No utilizar imágenes genéricas de stock en la interfaz operativa. Iconos Lucide coherentes; ninguna acción depende únicamente de un icono o color.

## 2. Tokens iniciales

| Token | Dark | Light | Uso |
|---|---|---|---|
| --background | #09090B | #FAFAFA | Canvas |
| --surface | #18181B | #FFFFFF | Paneles |
| --surface-raised | #222225 | #F4F4F5 | Hover/flyouts |
| --border | #27272A | #E4E4E7 | Líneas y separación |
| --text | #FAFAFA | #18181B | Texto principal |
| --muted | #A1A1AA | #52525B | Secundario |
| --accent | #A78BFA | #6D28D9 | Links, seleccionados, foco |
| --primary | #7C3AED | #6D28D9 | Botones con texto blanco; verificar contraste |
| --success | #34D399 | #047857 | Confirmación |
| --warning | #FBBF24 | #92400E | Riesgo |
| --danger | #F87171 | #B91C1C | Error |

La paleta es inicial. Medir contraste de cada combinación real antes de aprobar, incluidos estados deshabilitados, enlaces, foco y gráficos. Colores de áreas no equivalen a estados semánticos. El usuario puede elegir claridad y tema auto.

- Tipografía: Geist o Inter (licencia y self-hosting a verificar), fallback system-ui. Tabulares para tiempo/números.
- Escala: 12 (metadata), 14 (body compacto), 16 (body principal / móvil), 20 (panel), 28–32 (título de vista).
- Espaciado sobre base 4 px: 4/8/12/16/24/32. Radius: 8 control, 12 panel, 16 diálogo. Separación con borde, no sombra dramática.
- Motion: 120–180 ms hover/transiciones, 200–250 ms panel; reduced-motion elimina animación no esencial.
- Objetivo táctil: mínimo 44×44 px para acciones primarias táctiles.
- Icons: 16/20/24 px, labelled cuando no hay texto.

## 3. Shell y rutas

| Ruta | Nombre ES / EN | Propósito |
|---|---|---|
| /today | Hoy / Today | Agenda, prioridad, capacidad, avisos y acceso a planificar |
| /calendar | Calendario / Calendar | Vistas día/semana/mes; edición de bloques |
| /tasks | Tareas / Tasks | Inbox, filtros, lista, detalle |
| /projects | Proyectos / Projects | Proyecto, tareas y progreso |
| /planner | Planificador / Planner | Configuración y revisión de propuesta |
| /focus | Concentración / Focus | Temporizador y sesión actual |
| /insights | Análisis / Insights | Semana, horas, progreso |
| /settings | Ajustes / Settings | Perfil, idioma, tema, áreas, disponibilidad, integraciones, privacidad |
| /login | Acceso / Sign in | Autenticación; sin sidebar |

Rutas privadas autenticadas. URL preserva rango/filtros no sensibles y admite back/forward. En desktop: sidebar 216–248 px colapsable, encabezado compacto con título contextual, búsqueda y avisos, panel principal y detalle opcional. Tablet: sidebar compacta o drawer. Móvil: barra inferior Hoy, Calendario, Tareas, Proyectos, Más (Focus, Insights, ajustes); planificador desde Hoy/Calendario. Evitar mostrar 8 botones en bottom nav.

## 4. Wireframes originales de escritorio

### Today (1366 px referencia)

```text
┌──────────────┬──────────────────────────────────────────────────────────┐
│ axiom         │ Hoy · mar 22 dic                     Buscar     Avisos │
│ Today         ├──────────────────────────────────────────────────────────┤
│ Calendar      │ Próximo compromiso       Capacidad restante   [Plan]   │
│ Tasks         ├───────────────────────────────────┬──────────────────────┤
│ Projects      │ Agenda de hoy                     │ Tareas relevantes    │
│ Focus         │  08:00 ┃ Clase (fijo)              │ [ ] Parcial         │
│ Insights      │  12:00 ┃ Descanso (protegido)      │ [ ] Revisar código   │
│               │  14:00 ┃ Estudio                 │ [ + Nueva tarea ]   │
│ Areas         │  16:00 ┃ Libre                   ├──────────────────────┤
│ Settings      │                                   │ Plazos en riesgo     │
│ Profile       │                                   │ 1 tarea · revisar    │
└───────────────┴───────────────────────────────────┴──────────────────────┘
```

Widgets: agenda, prioridades, capacidad y progreso; configurar desde menú de Today. Cada widget ofrece navegación relevante, datos reales y vacío explicativo. No mostrar "72% productivity" sin definición.

### Calendar

Barra superior: Hoy, anterior/siguiente, fecha, Day/Week/Month, filtros y New event; grilla con horas y días; leyenda fuente/estado. Distinción visual:
- compromiso fijo: color de área, icono candado y texto;
- bloque protegido: zona rayada o tono neutro;
- bloque manual: borde sólido;
- propuesta: borde discontinuo / preview y texto no aplicado;
- importado: etiqueta Google, solo lectura;
- conflicto: icono/estado visible, no solo color.

Formulario con inicio/fin, zona cuando proceda, tipo, área y tarea asociada. Drag-and-drop opcional con confirmación y alternativa por teclado. En móvil predeterminar agenda diaria y permitir semana compacta sin scroll de toda página.

### Tasks

Inbox / Today / Upcoming / Completed / All, búsqueda y filtros área/proyecto/prioridad. Cada fila: checkbox, título, vencimiento, estimación, estado. Creación rápida: título + opcionales; panel detalle para campos avanzados, dependencias pos-v1. El estado vacío permite crear; la eliminación pide confirmación o undo cuando pueda revertirse.

### Projects

Lista de proyectos con nombre, estado y progreso definido como done/total no archivado. Sin tareas: “Sin tareas todavía”. Detail: tareas, fecha objetivo, área, acciones; no fingir Kanban si no se implementa.

### Planner

1. Seleccionar horizonte, preferencias/disponibilidad (vista editable con retorno a Settings).
2. Generar y mostrar propuesta con fecha/hora, motivos, tareas no asignadas, capacidad y riesgo.
3. Comparar original vs. propuesto; aprobar explícitamente, descartar/regenerar.
4. Si cambian datos, invalidar y mostrar por qué, sin aplicar.
5. Confirmar aplicación y permitir undo sujeto a versiones. Nunca mostrar botón activo si no es funcional.

### Focus

Selector de tarea o sesión libre, temporizador grande, inicio/pausa/reanudar/finalizar/cancelar. Trabajo transcurrido y pausa separados. Confirmar cancelar. El temporizador se deriva del estado persistido y reloj, no de contar ticks de JavaScript. Mostrar retorno tras recarga.

### Insights

Semana actual/anterior y rango definido; resumen de minutos planificados y reales, gráfico por área, tareas completadas, relación estimación/real para tareas completadas con estimación. Mostrar unidad, valores, fuente y rango; tabla equivalente para lector de pantalla. No usar colores como única distinción.

### Settings

Appearance (claro/oscuro/auto), Language, Timezone, disponibilidad y tiempo protegido, áreas, integraciones, permisos de notificaciones, exportación y eliminación. Conexiones muestran estado, última actualización, permisos lectura y acción desconectar. No pedir permisos en onboarding sin contexto.

## 5. Componentes y estados

Button (primary/secondary/ghost/destructive, loading), Input, Select, Date/Time picker, Modal/Drawer, Tabs, Toast + mensajes inline, Data table/list, Empty/Error/Offline, Skeleton, Badge de estado real, TaskRow, CalendarBlock, ProposalDiff, FocusTimer, Chart+table, NotificationItem.

Todas las vistas implementan: loading, empty, error con retry, success/persistencia confirmada, permisos (no auth/no provider), validación de formulario y red caída. Acción destructiva explícita. Requests pendientes deshabilitan doble submit, no bloquean la navegación innecesariamente. No mostrar success si servidor no confirmó.

## 6. i18n y accesibilidad

- UI, errores, labels y aria-labels en catálogo ES/EN con paridad de claves. Identificadores internos y enum keys en inglés. Usar Intl para fecha/hora y número; zona IANA definida por usuario; no traducir contenido del usuario.
- HTML semántico, labels visibles, foco lógico, skip link, Escape, retorno de foco en diálogo; pruebas por teclado y lector de pantalla en flujos críticos.
- Objetivo WCAG 2.2 AA, incluida navegación y contraste; validar realmente, no declarar conformidad por usar component library.
- Mantener adaptación 360/768/1280+ con pruebas Playwright. Los gráficos/calentarios deben tener alternativa no visual.

## 7. Criterios visuales antes de release

Capturar screenshots con datos sintéticos en escritorio 1440×900, tablet 768×1024 y móvil 390×844, temas claro/oscuro y ambos idiomas. Revisar clipping, texto largo, scroll, foco, contraste y estados sin datos. Realizar pruebas manuales en PC, tablet Android y teléfono Android; probar otros navegadores como esfuerzo razonable. El logotipo y diseño de marketing final requieren revisión humana.
