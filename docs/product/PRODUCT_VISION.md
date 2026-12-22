# Product Vision — Axiom

**Versión de especificación:** 1.0 | **Estado de producto:** predesarrollo | **Fecha:** 2026-12-21

## Visión

Axiom transforma compromisos dispersos, tareas y proyectos en un plan diario coherente que el usuario puede entender, controlar y ajustar. Organizarse debe consumir menos tiempo que realizar el trabajo.

Propuesta de valor: *Make time for what matters.* Axiom combina gestión de responsabilidades, calendario, planificación verificable y seguimiento real de tiempo en una experiencia minimalista y multidispositivo.

## Usuario y contexto

Usuario inicial: Johan, estudiante universitario que combina clases, preparación de evaluaciones, desarrollo de software, deporte y vida personal; utiliza Windows, tablet y Android, Google Calendar y Google Tasks. El producto no debe codificar estos ejemplos como campos obligatorios. Otras personas crean sus propias áreas, horarios y preferencias.

Jobs-to-be-done:
- Al empezar el día, entender próximos compromisos y tareas relevantes sin saltar de aplicación.
- Cuando se aproxima un plazo, saber si hay capacidad real para terminar.
- Cuando cambia un compromiso, obtener una propuesta de reorganización sin perder control.
- Iniciar trabajo, registrar tiempo e identificar si las estimaciones eran realistas.
- Consultar y editar desde cualquiera de mis dispositivos.

## Principios

1. **Calendario primero, no una lista infinita:** el tiempo disponible es una restricción, no un deseo.
2. **Control humano:** ninguna propuesta mueve compromisos o tareas automáticamente; se aplica explícitamente.
3. **Transparencia:** explicar por qué se asignó o no una tarea; aceptar planes incompletos con advertencias.
4. **Personal y flexible:** áreas genéricas, no dashboards rígidos dedicados a una carrera o deporte.
5. **Experiencia premium:** rapidez percibida, claridad, jerarquía, accesibilidad, densidad útil.
6. **Robustez > cantidad:** persistencia real, manejo de conflictos, pruebas y seguridad desde la base.
7. **Autonomía tecnológica:** funciona sin LLM, sin suscripciones de pago obligatorias y sin integraciones externas.
8. **Privacidad:** el código es público pero los datos del usuario no.

## Flujo principal

Capturar tarea → estimar (si necesita planificación) → consultar calendario y tiempo protegido → generar propuesta → revisar / editar / aprobar → ejecutar → registrar tiempo → analizar y ajustar próximas estimaciones.

## Diferenciación

La propuesta no afirma inventar el calendario, time blocking ni planificación automática. La diferencia deseada es la integración bien ejecutada de la carga real, reglas explícitas, planificación explicable, foco y métricas honestas. Inspiraciones de calidad visual: Linear y Raycast; no reproducir su interfaz.

## Indicadores de éxito (objetivos de producto, no resultados)

- Utilizar Axiom durante al menos dos semanas de forma cotidiana y documentar problemas observados.
- Poder capturar una tarea básica en menos de 20 segundos en tres dispositivos, medido en una prueba manual.
- Cero solapamientos introducidos por el planificador y cero modificación de bloques protegidos en pruebas de aceptación.
- Reanudar sesión y ver cambios desde otro dispositivo en la siguiente recarga o retorno a la app.
- Cada flujo esencial cuenta con happy path, estado vacío, error, red lenta y test de aislamiento de cuenta.
- Evidencia pública: demo con datos ficticios, README, arquitectura, CI y versión etiquetada.

## Fuera de alcance

Apps nativas, widgets nativos de Android/Windows/iOS, colaboración y equipos, finanzas, sistema de notas, gamificación compleja, predicción de bienestar, IA integrada, sincronización offline de escrituras y repositorios GitHub conectados. Se evaluarán posteriormente. La prioridad del usuario incluye widgets web y notificaciones; se concretan en PRD sin prometer capacidades nativas.

## Marca

Axiom es el nombre elegido para el proyecto. Se trata de identidad interna inicial, no de una declaración de disponibilidad de marca comercial, dominio o nombre de paquete. Validar disponibilidad antes de promoverlo públicamente fuera de un repositorio personal.
