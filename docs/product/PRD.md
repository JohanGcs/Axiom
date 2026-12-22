# Product Requirements Document — Axiom

Baseline 1.0. Alcance aprobado por el propietario a nivel de producto: personal, PWA, ES/EN, minimal, planificación híbrida, open source, objetivo sin gasto, diez módulos prioritarios. La secuencia y detalles siguientes son la propuesta de implementación inicial.

## 1. Alcance por incrementos

| Incremento | Objetivo | Incluye |
|---|---|---|
| M0 / semanas 1–4 | Fundamentos utilizables | Cuenta, áreas, tareas, proyectos, Today, calendario manual, ES/EN, diseño responsive |
| M1 / semanas 5–8 | Diferenciación | Smart Planner, riesgo de plazo, propuesta y aplicación transaccional |
| M2 / semanas 8–10 | Uso cotidiano ampliado | Google Calendar/Tasks de lectura, Focus, Insights |
| M3 / semanas 11–12 | Release | PWA instalable, widgets de Today, centro de avisos, notificaciones en navegador si viables, seguridad, accesibilidad, docs |
| Después de v1 | Evolución | Rutinas recurrentes propias, integración bidireccional, optimización avanzada, push en segundo plano si no cabe, offline completo/nativas, IA opcional |

Etiquetas: **Must** = bloquea el incremento correspondiente; **Should** = objetivo de v1; si una dependencia externa bloquea, documentar y entregar degradación funcional, sin fingir que está disponible. Los módulos seleccionados tienen presencia en v1, con alcance limitado explícito.

## 2. Glosario

- **Area:** categoría personal (Universidad, Deporte, etc.).
- **Project:** conjunto de tareas orientado a un resultado; área opcional.
- **Task:** responsabilidad pendiente, no necesariamente asociada a fecha o duración.
- **Fixed event:** compromiso con inicio y fin, inamovible por el motor.
- **Protected block:** tiempo reservado para descanso o vida personal.
- **Time block:** asignación manual o aprobada del planificador a una tarea.
- **Focus session:** tiempo real observado de trabajo, no tiempo planificado.
- **Proposal:** conjunto de cambios sugeridos, no aplicado.
- **Widget:** componente compacto configurable dentro de Today o de una ruta PWA; no widget nativo del SO.

## 3. Requisitos funcionales

| ID | M | Prioridad | Requisito |
|---|---|---|---|
| RF-001 | M0 | Must | Iniciar/cerrar sesión; acceso inicial a instancia personal por invitación o allowlist; sesión persistente segura. |
| RF-002 | M0 | Must | CRUD de áreas; nombre, color, icono; archivar o reasignar referencias sin pérdida accidental. |
| RF-003 | M0 | Must | CRUD y completar/reabrir tareas locales con título, descripción, área/proyecto, prioridad, fecha límite opcional, estimación opcional, divisibilidad y mínimo de sesión. |
| RF-004 | M0 | Must | CRUD de proyectos, estado, fecha objetivo opcional, lista de tareas y progreso basado en tareas completadas. |
| RF-005 | M0 | Must | Calendario por día/semana/mes, eventos fijos, bloques protegidos y bloques de tarea; filtros de área. Crear y editar por formulario accesible. |
| RF-006 | M0 | Must | Asignar y modificar bloques manualmente; comprobar colisiones y no permitir intervalos inválidos; cambios externos incompatibles se muestran como conflicto. |
| RF-007 | M0 | Must | Today muestra fecha local, siguiente compromiso, tareas relevantes, calendario y capacidad; acciones rápidas reales. |
| RF-008 | M0 | Must | Persistencia de cambios en servidor, actualización al volver a la app o recargar y detección de edición obsoleta; sin promesa de real-time. |
| RF-009 | M2 | Must | Iniciar, pausar, reanudar, finalizar o cancelar Focus; vinculación opcional a tarea, duración activa, recuperar sesión tras recarga. |
| RF-010 | M1 | Must | Generar propuesta de planificación por día/horizonte configurable de 1–7 días, indicando bloques, motivos, restricciones y tareas sin asignar. |
| RF-011 | M1 | Must | Revisar, aceptar o descartar propuesta; revalidar versión y conflictos en transacción antes de aplicar; revertir propuesta aplicada si sus bloques no cambiaron. |
| RF-012 | M1 | Must | Radar de plazos: comparar demanda restante con disponibilidad antes de plazo, distinguir sin estimación / riesgo / imposible / planificado. |
| RF-013 | M2 | Should | Conectar Google Calendar con OAuth y elegir calendarios; importación de solo lectura, refresco manual, estado/error/última actualización, desconexión. |
| RF-014 | M2 | Must | Insights semanales de tiempo planificado vs. registrado por área, tareas completadas, duraciones y discrepancia estimación/real; sin inventar datos faltantes. |
| RF-015 | M3 | Must | PWA instalable en navegadores compatibles, HTTPS, manifest, iconos, experiencia de desconexión clara y shell sin información privada. |
| RF-016 | M0 | Must | Onboarding y settings: idioma ES/EN, tema auto/claro/oscuro, zona IANA, disponibilidad semanal y ventanas protegidas. |
| RF-017 | M1 | Must | Regenerar una propuesta al cambiar restricciones, sin mover automáticamente bloques manuales ni externos. |
| RF-018 | M2 | Should | Conectar Google Tasks y elegir listas; importar tareas como registros vinculados, permitir atributos de planificación locales y detectar cambios/borrados. Solo lectura; el estado fuente y ediciones locales se distinguen. |
| RF-019 | M3 | Must | Centro de notificaciones interno: plazos próximos, conflictos y fin de foco; marcar leído, silenciar clase y enlaces a recursos autorizados. |
| RF-020 | M3 | Must | Widgets de Today: agenda, tareas, capacidad y progreso; mostrar/ocultar y guardar preferencias. |
| RF-021 | M3 | Should | Notificaciones del navegador opt-in mientras la app ejecuta lógica; si navegador no compatible o permiso negado, avisos internos funcionan. |
| RF-022 | M3 | Must | Exportar datos propios a JSON con versión de esquema, sin tokens; eliminar cuenta/datos tras confirmación. |
| RF-023 | M3 | Should | Paleta de acciones y navegación global por teclado; búsqueda básica de tareas/proyectos propios. |
| RF-024 | Pos-v1 | Later | Web Push entregado por servidor fuera de la app, con suscripciones y job programado, si es sostenible sin costo. |
| RF-025 | Pos-v1 | Later | Recurrencias configurables propias, integración de escritura y sincronización offline. |

Hasta RF-006, se permiten formularios; drag-and-drop es mejora Should en M3, nunca única forma de editar. Si un calendario importado se solapa con otro compromiso, mantener ambos y reportar; no mutar los externos.

### Política de tareas y calendario

- Título obligatorio, estado todo/in_progress/done/archived. Prioridad baja/normal/alta/urgente. Estimación y fecha opcionales; sin duración, el planificador solicita completar el dato y no inventa.
- Fecha puede ser solo día o fecha-hora; una fecha sola vence al final del día local (límite exclusivo: inicio del día siguiente); mostrar diferencia.
- Tiempo restante para planificar = estimación menos progreso explícito confirmado, nunca menor que cero. Focus es evidencia de tiempo, no medida automática de trabajo restante.
- Una tarea archivada o completada queda fuera de próximas propuestas; bloques pasados conservan historia; mostrar aviso para liberar bloques futuros.
- Bloques manuales, aprobados, fijos y protegidos ocupan capacidad hasta modificación explícita. Propuestas pendientes no la ocupan.
- Aprobación de propuesta completa o rechazo en v1; edición manual antes de regenerar opcional, aceptación parcial pos-v1.
- Importaciones Google no son dependencia del flujo manual. Tareas importadas conservan título, día programado, fecha límite real (si disponible) y estado fuente; el día programado de Google no equivale a un vencimiento. Datos locales como estimación/prioridad y vencimiento local explícito no se sobrescriben por refresco. Ver reglas en INTEGRATIONS.

### Definición operativa de resumen y estadísticas
- Today: siguiente evento activo o futuro en la fecha local, excluyendo cancelados; si hay solapados, mostrar conflicto. Tareas relevantes: vencidas, con vencimiento de hoy o bloque activo de hoy; resto en Tasks. Capacidad útil = longitud de unión de ventanas disponibles de hoy, recortada desde ahora, menos unión de ocupación y buffers; respetar cap configurado. No sumar dos veces eventos coincidentes.
- Project progress = completadas / total de tareas no archivadas del proyecto; si total=0 mostrar sin tareas. No atribuirlo a horas.
- Insights: en rango [inicio local, fin local exclusivo), planned minutes = minutos de bloques activos tipo task intersectados con rango, agrupados por área histórica disponible (o “Sin área”). Actual minutes = suma de segmentos activos de Focus finalizados/intersectados con rango, excluidas pausas y cancelados; no contar sesiones en curso como finalizadas. Los bloques/foco sin área se reportan aparte. Si un conflicto externo invadió un bloque existente, mostrarlo como conflicto, no fingir ejecución. Variación de estimación = real/estimada para tareas completadas con estimación >0 y foco vinculado; falta de registro no equivale a 0 horas reales.
- Widgets: orden fijo inicial (agenda, tareas, capacidad, progreso); v1 permite visibilidad individual, no requiere editor drag-and-drop. Persistir por cuenta.
- Avisos internos: por defecto próximas 24 h (configurable), cambios de riesgo/conflicto y fin de foco; deduplicar por recurso y versión/fecha. Al abrir app o regresar, recalcular; no prometer puntualidad con navegador cerrado. Marcar leído no elimina datos de tarea.

## 4. No funcionales

| ID | Criterio |
|---|---|
| RNF-001 | Responsive 360, 768, 1280+ px; sin scroll horizontal en vistas principales; calendario con scroll interno cuando proceda. |
| RNF-002 | Claro/oscuro/auto, ES/EN completos; sin claves de traducción visibles; formatos de fecha según locale. |
| RNF-003 | Autorización y RLS para todo acceso; pruebas con dos usuarios y anónimo. Sin filtración cruzada. |
| RNF-004 | HTTPS en despliegue; secretos server-side; expiración de sesiones y tokens controlada. |
| RNF-005 | Validación cliente para UX y servidor para autoridad; errores manejados y mensajes no sensibles. |
| RNF-006 | Objetivo WCAG 2.2 AA; teclado, foco visible, contraste, navegación semántica y reduced motion. No afirmar certificación sin auditoría. |
| RNF-007 | CI bloquea fallos de lint, typecheck, unitarios, integraciones y E2E críticos. Invariantes del motor verificadas en cada cambio. |
| RNF-008 | Exportación propia versionada, borrado explícito y guía de recuperación/backups del despliegue; no datos privados en caché persistente. |
| RNF-009 | Objetivo p95 < 2 s en operaciones comunes de red bajo escenario de referencia documentado; medir, no afirmar cumplido sin evidencia. |
| RNF-010 | Planificar 100 tareas y 7 días en < 1 s en entorno local representativo, medido con benchmark reproducible; limitar entradas. |
| RNF-011 | Almacenar instantes UTC y zonas IANA; intervalos semiabiertos; manejar DST y eventos all-day. |
| RNF-012 | Contratos de APIs tipados, esquemas validados y migraciones reproducibles; pin de runtime y lockfile. |
| RNF-013 | Presupuesto objetivo 0 USD/mes; no habilitar facturación o servicios de pago sin aprobación; fallback local. |
| RNF-014 | Logs sin PII/tokens; mensajes de error accesibles, estados retry y rollback sin pérdida silenciosa. |
| RNF-015 | Calendario/planner funcionan sin proveedores externos; indisponibilidad de sync no bloquea dominio. |

## 5. Navegación y pantallas

Today, Calendar, Tasks, Projects, Focus, Insights, Settings; Smart Planner accesible desde Today y Calendar y su vista de revisión. Áreas dentro de Settings y filtros. Widgets/avisos en Today y menú de notificaciones. Integraciones en Settings. Detalles en DESIGN_SYSTEM.

## 6. Release v1.0

Debe pasar Definition of Done, security gates y smoke cross-device, más todos los Must. Para Should no implementados, publicar explícitamente limitación, razón y siguiente issue (en especial OAuth o notificaciones). No promover un mockup como funcionalidad. Un producto usable con integraciones de lectura, configuración de idiomas, foco y planificador es el objetivo, no una promesa contractual de entrega en plazo.
