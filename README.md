# Volt Campus

Aplicación de estudio para un espacio compartido de **un administrador y dos alumnos**. El administrador mantiene el contenido académico común; cada alumno conserva sus tareas, apuntes, exámenes, sesiones y progreso por separado.

La autenticación y sincronización se realizan con Supabase. Los datos se guardan en la base central del proyecto y se comparten entre los dispositivos autorizados. Los respaldos JSON siguen disponibles desde Configuración.

## Configuración de Supabase

1. Creá un proyecto en Supabase.
2. Abrí el SQL Editor y ejecutá el contenido de `supabase/migrations/202612020001_initial_workspace.sql`.
3. En Authentication, habilitá el acceso por correo y contraseña. La base permite como máximo tres perfiles.
4. Instalá la Supabase CLI y vinculá este proyecto:

   ```powershell
   supabase login
   supabase link --project-ref TU_PROJECT_REF
   supabase functions deploy create-student
   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=TU_SERVICE_ROLE_KEY
   ```

   La clave `service_role` solo se configura como secreto de la función; **nunca** la pongas en el frontend ni en `.env.local`.
5. En Supabase, copiá la URL del proyecto y la clave pública/publishable del cliente. Creá `.env.local` a partir de `.env.example` y completá:

   ```env
   VITE_SUPABASE_URL=https://TU_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
   ```

6. Instalá dependencias y arrancá la aplicación:

   ```powershell
   pnpm install
   pnpm dev
   ```

7. Creá una cuenta desde la aplicación. En el SQL Editor, otorgale el rol de administrador usando su correo:

   ```sql
   update public.profiles
   set role = 'admin'
   where lower(email) = lower('admin@ejemplo.com');
   ```

   Cerrá sesión e ingresá otra vez. El primer inicio del administrador publica el contenido académico inicial en el espacio compartido.
8. Desde Administración, creá las dos cuentas de alumno con sus correos y contraseñas iniciales. Compartí esas contraseñas en privado.

   Para que los tres puedan usarla, publicá el frontend en un hosting HTTPS (por ejemplo, Vercel o Netlify) con las mismas dos variables `VITE_` configuradas. No publiques `.env.local`.

## Uso y datos

- Materias, programas, horarios, recursos y secciones son contenido compartido que administra el perfil admin.
- El avance de temas, apuntes, ejercicios, tareas, exámenes, errores y sesiones pertenece a cada cuenta.
- La base aplica políticas Row Level Security: los alumnos solo pueden leer y escribir sus propios datos; el administrador mantiene el contenido común y puede consultar los datos necesarios para el monitoreo.
- El espacio limita el registro a tres cuentas. El administrador crea las dos cuentas de alumno desde su panel.
- Usá **Configuración → Exportar JSON** para guardar una copia. La importación valida estructura y versión antes de reemplazar datos; solo el administrador puede restaurar también el contenido compartido.
- No se debe considerar el frontend como una app totalmente offline: la autenticación y la sincronización requieren conexión con Supabase.

## Desarrollo

```powershell
pnpm dev
pnpm build
```

La contraseña inicial del alumno se define al crear la cuenta. Si se necesita cambiarla, puede utilizar el flujo de recuperación de contraseña configurado en Supabase Auth.
