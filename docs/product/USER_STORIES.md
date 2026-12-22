# User stories and acceptance criteria

Las historias se implementan por issue y referencian RF del PRD. Los escenarios son mínimos; añadir casos límite pertinentes. Given/When/Then en términos observables.

| ID | RF | Historia / criterios de aceptación |
|---|---|---|
| US-001 | 001,008 | Como usuario autorizado, ingreso desde un dispositivo. Dado que no tengo sesión, las rutas privadas piden login. Al validarme, no veo datos de otros usuarios. Al salir, no quedan datos privados visibles al retroceder. Usuario no invitado no obtiene acceso. |
| US-002 | 002,016 | Creo un área con color y nombre; aparece en filtros y selección de tareas. Al archivar un área con asignaciones, se ofrece conservar historial o reasignar; no se borran tareas implícitamente. |
| US-003 | 003 | Creo una tarea únicamente con título; aparece en Tasks y Today según filtros. Título vacío o estimación negativa se rechazan. Edito y persisto; puedo completar/reabrir. Sin duración no se programa automáticamente. |
| US-004 | 003,004 | Creo proyecto, lo asocio a un área, añado tareas y veo completadas/total. Proyecto sin tareas muestra estado vacío, no porcentaje inventado. Una tarea no puede asociarse a proyecto de otro usuario ni área incompatible. |
| US-005 | 005,006 | Creo evento fijo y tiempo protegido con inicio/fin válidos. Arrastro (si disponible) o edito con teclado/formulario. Se rechaza un bloque de tarea que se solapa con cualquiera de ellos; eventos externos solapados generan aviso. El borde exacto fin=inicio es válido. |
| US-006 | 007,020 | Al abrir Today veo fecha en mi zona, siguiente evento, tareas pendientes y capacidad real después de compromisos/protección. Sin datos aparecen acciones útiles. Al ocultar un widget y reabrir, permanece oculto. |
| US-007 | 008 | Edito una tarea desde PC y luego recargo en móvil: veo valor persistido. Con dos ediciones concurrentes, la segunda basada en versión antigua recibe conflicto y opción de recargar; ningún cambio exitoso se pierde en silencio. |
| US-008 | 010,012 | Solicito plan de una semana con clases y vencimientos; todos los bloques respetan huecos, duración mínima y plazos; las tareas imposibles y sin duración se listan con motivo. Mismos datos y reloj = mismo plan. |
| US-009 | 011,017 | Reviso la propuesta; cancelar no cambia calendario. Si acepto, se guardan todos los bloques o ninguno y el estado es aplicado. Doble clic no duplica. Si entre generación y aprobación cambió un compromiso, detectar plan obsoleto y pedir regenerar. |
| US-010 | 011 | Tras aplicar, deshago la propuesta si sus bloques no fueron editados y la operación es segura; solo elimina bloques generados por dicha propuesta. Si alguno se editó, se rechaza el undo y se ofrece gestión manual. |
| US-011 | 012 | Una tarea de 120 min con solo 60 min válidos antes de su plazo se indica en riesgo/imposible de completar según duración divisible. Otra sin plazo muestra “sin fecha”, no alerta artificial. Demanda compartida no debe contar el mismo hueco como disponible para todos. |
| US-012 | 013 | Conecto Google Calendar tras consentimiento y elijo calendario. Después del refresco, eventos aparecen con fuente y no son movibles. Repetir importación no duplica; un borrado se refleja; revocación informa y el usuario puede reconectar o eliminar datos importados. |
| US-013 | 018 | Importo una lista Google Tasks. El día programado se mantiene sin hora supuesta y no se convierte en fecha límite; solo se usa deadline.date válido o un plazo local explícito. Añado estimación local; al refrescar un cambio de título remoto, se conserva estimación. Si la tarea se elimina remotamente, se marca desvinculada/retirada, sin borrar historial. No hay escrituras a Google. |
| US-014 | 009 | Inicio foco vinculado a una tarea, pauso 5 min, reanudo y termino. Tiempo registrado excluye pausa; recarga recupera sesión; no se crean sesiones paralelas para misma cuenta; cancelar no infla métricas. |
| US-015 | 014 | Consulto Insights de semana local. Planificado y real aparecen separados; intervalos que atraviesan medianoche se dividen. Sin datos se explica. No se suman tareas completadas como horas. |
| US-016 | 015 | Instalo en navegador compatible, abre como app. Sin conexión muestra shell y aviso sin afirmar que cambios se guardaron. No hay caché persistente privada; conectar nuevamente restaura flujo. |
| US-017 | 016 | Cambio a ES/EN y tema oscuro/claro; persiste en otra sesión; no se rompen fechas/etiquetas ni layout. Cambio zona y verifico el significado de fecha pura y de instantes (no se desplazan instantáneamente los eventos reales). |
| US-018 | 019,021 | Veo recordatorio interno de plazo, marco leído y no vuelve a aparecer como nuevo por el mismo evento. Si otorgo permiso en navegador compatible recibo aviso elegible en sesión; si niego, continúa el centro interno y no se insiste automáticamente. No se promete aviso exacto con app cerrada. |
| US-019 | 022 | Descargo JSON de mis datos válidos, sin secretos. La eliminación de cuenta requiere reautenticación/confirmación; se revocan integraciones y quedan eliminados los recursos según SECURITY. |
| US-020 | 023 | Busco proyecto o tarea por término; resultados únicamente de mi cuenta. Ctrl/Cmd+K abre paleta y Escape cierra, foco retorna al disparador; todas las acciones también existen en UI. |

## Escenario integrador de release

Usuario ficticio con área University, proyecto Algorithms, tarea de 90 min con vencimiento mañana y evento fijo 10:00–12:00. En ventana 09:00–13:00, descanso protegido 12:00–12:30. Genera propuesta de 90 min divisible (mínimo 30), revisa dos bloques sin cruces, aplica, inicia Focus en uno, completa tarea y comprueba progreso. Otro usuario no puede acceder a ningún registro ni por URL directa. Recarga en móvil, cambia idioma, comprueba calendario y exporta JSON. Si Google está conectado, el evento externo sigue siendo de solo lectura.
