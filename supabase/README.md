# A-003 · Entorno aislado

Solo para pruebas en esta máquina. Usa Docker Desktop con motor Linux local y Node 24.24.0. No enlaces la CLI a un proyecto alojado. Evita compartir salidas de la CLI que muestren claves o enlaces del buzón.

1. Verifica `docker info` y `wsl --status` en Windows. Si Windows solicita reiniciar, guarda tu trabajo y hazlo cuando te convenga.
2. En la raíz, `npm run local:start` crea o verifica la red axiom-local limitada a 127.0.0.1 y arranca Supabase con migraciones. Verifica que los puertos publicados no sean públicos antes de usarlo. API 54321, PostgreSQL 54322, Mailpit 54324.
3. Ejecuta una vez `npm run local:env`. Solo copia la clave publicable en .env.local. Si el archivo existe, el comando se detiene para evitar sobrescribirlo. Nunca uses una clave administrativa en Next.js.
4. Arranca `npm run dev -- --hostname 127.0.0.1` en el puerto 3000. En otra terminal ejecuta `npm run local:invite -- demo@example.com`. Abre [Mailpit](http://127.0.0.1:54324), sigue la invitación y elige una contraseña exclusiva de pruebas. El registro público está deshabilitado.
5. Prueba el acceso, confirma la zona sugerida, cambia el perfil, recarga y cierra sesión. Comprueba el botón Atrás y la recuperación desde el buzón. Nunca guardes datos reales ni grabes trazas de autenticación.
6. Ejecuta `npm run test:integration`, `npm run build` y `npm run test:e2e`. Playwright usa el puerto 3142. Sin Docker solo se puede verificar la parte pública con `npm run test:e2e -- public.spec.ts` tras compilar.
7. Para detener contenedores usa `npx supabase stop` sin opciones de borrado. La reversión en rollback solo admite una tabla vacía y debe ensayarse en una copia desechable. En una base con datos conserva una copia comprobada y utiliza una migración correctiva. No restablezcas una base de producción.

En Windows usa siempre `npm run local:start`. Docker Desktop 4.103.0 ignoró la IP predeterminada de la red durante la primera prueba. El script compila temporalmente scripts/LoopbackDocker.cs con el compilador de .NET Framework de Windows y limita su uso al proceso de arranque. Este añade 127.0.0.1 explícitamente a las publicaciones de la CLI. El script comprueba los puertos efectivos. Verifica también con `docker ps --filter network=axiom-local` antes de utilizar datos de prueba.

Tras modificar el esquema genera y revisa los tipos de PostgreSQL con `npx supabase gen types typescript --schema public` en la CLI 3.8.0 local. El cliente utiliza src/infrastructure/supabase/database.types.ts y Zod valida los valores en ejecución.
