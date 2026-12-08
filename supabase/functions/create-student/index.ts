import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const respond = (status: number, body: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return respond(405, { error: 'Método no permitido.' });

  const authorization = request.headers.get('Authorization');
  const token = authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return respond(401, { error: 'Iniciá sesión como administrador.' });

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return respond(500, { error: 'La función no tiene configuradas las claves de Supabase.' });
  }

 const callerClient = createClient(supabaseUrl, anonKey, {
  global: { headers: { Authorization: `Bearer ${token}` } }
});
  const { data: authData, error: authError } = await callerClient.auth.getUser(token);
  if (authError || !authData.user) return respond(401, { error: 'La sesión ya no es válida.' });

  const { data: profile, error: profileError } = await callerClient
    .from('profiles')
    .select('role,status')
    .eq('id', authData.user.id)
    .maybeSingle();
  if (profileError || profile?.role !== 'admin' || profile.status !== 'active') {
    return respond(403, { error: 'Solo el administrador activo puede crear cuentas.' });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return respond(400, { error: 'El contenido enviado no es JSON válido.' });
  }
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return respond(400, { error: 'Los datos del alumno son inválidos.' });
  }

  const student = payload as Record<string, unknown>;
  const name = typeof student.name === 'string' ? student.name.trim() : '';
  const email = typeof student.email === 'string' ? student.email.trim().toLowerCase() : '';
  const career = typeof student.career === 'string' ? student.career.trim() : '';
  const password = typeof student.password === 'string' ? student.password : '';
  if (!name || name.length > 80 || !email || email.length > 254 || !career || career.length > 100) {
    return respond(400, { error: 'Revisá el nombre, correo y carrera del alumno.' });
  }
  if (password.length < 8 || password.length > 128) {
    return respond(400, { error: 'La contraseña inicial debe tener entre 8 y 128 caracteres.' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, career }
  });
  if (error) {
    const status = error.status === 422 ? 409 : error.status || 400;
    return respond(status, { error: error.message });
  }
  if (!data.user) return respond(500, { error: 'Supabase no devolvió la cuenta creada.' });

  return respond(201, { id: data.user.id, email: data.user.email || email });
});
