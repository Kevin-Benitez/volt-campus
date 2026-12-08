create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  career text not null default 'Ingeniería Electrónica',
  role text not null default 'student' check (role in ('admin', 'student')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  avatar_color text not null default '#0ea5e9',
  permissions jsonb not null default '{
    "canCreateSubjects": false,
    "canEditSyllabus": true,
    "canAddExercises": true,
    "canLogErrors": true,
    "canUseStudyMode": true,
    "canExportBackup": true
  }'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_state (
  id text primary key check (id = 'main'),
  data jsonb not null default '{"subjects":[],"sections":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.workspace_state (id)
values ('main')
on conflict (id) do nothing;

create table if not exists public.user_state (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and status = 'active'
  );
$$;

create or replace function public.is_workspace_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.update_my_profile(p_name text, p_career text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
    raise exception 'Se requiere una cuenta activa.';
  end if;
  if length(trim(coalesce(p_name, ''))) = 0 or length(trim(p_name)) > 80 then
    raise exception 'El nombre debe tener entre 1 y 80 caracteres.';
  end if;
  if length(trim(coalesce(p_career, ''))) = 0 or length(trim(p_career)) > 100 then
    raise exception 'La carrera debe tener entre 1 y 100 caracteres.';
  end if;

  update public.profiles
  set name = trim(p_name), career = trim(p_career)
  where id = (select auth.uid());
end;
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_count integer;
begin
  perform pg_advisory_xact_lock(hashtext('volt-workspace-account-cap'), 0);
  select count(*) into profile_count from public.profiles;
  if profile_count >= 3 then
    raise exception 'Este espacio admite un administrador y dos alumnos (máximo tres cuentas).';
  end if;

  insert into public.profiles (id, email, name, career)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'career', 'Ingeniería Electrónica')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.workspace_state enable row level security;
alter table public.user_state enable row level security;

drop policy if exists "Profiles visible to owner and admin" on public.profiles;
create policy "Profiles visible to owner and admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_workspace_admin()));

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles"
  on public.profiles for update to authenticated
  using ((select public.is_workspace_admin()))
  with check ((select public.is_workspace_admin()));

drop policy if exists "Active members read workspace" on public.workspace_state;
create policy "Active members read workspace"
  on public.workspace_state for select to authenticated
  using ((select public.is_active_member()));

drop policy if exists "Admins manage workspace" on public.workspace_state;
create policy "Admins manage workspace"
  on public.workspace_state for all to authenticated
  using ((select public.is_workspace_admin()))
  with check ((select public.is_workspace_admin()));

drop policy if exists "Users read own data and admins monitor" on public.user_state;
create policy "Users read own data and admins monitor"
  on public.user_state for select to authenticated
  using (
    (user_id = (select auth.uid()) and (select public.is_active_member()))
    or (select public.is_workspace_admin())
  );

drop policy if exists "Users create own data" on public.user_state;
create policy "Users create own data"
  on public.user_state for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_active_member()));

drop policy if exists "Users update own data and admins manage" on public.user_state;
create policy "Users update own data and admins manage"
  on public.user_state for update to authenticated
  using (
    (user_id = (select auth.uid()) and (select public.is_active_member()))
    or (select public.is_workspace_admin())
  )
  with check (
    (user_id = (select auth.uid()) and (select public.is_active_member()))
    or (select public.is_workspace_admin())
  );

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.workspace_state to authenticated;
grant select, insert, update, delete on public.user_state to authenticated;
grant execute on function public.is_active_member() to authenticated;
grant execute on function public.is_workspace_admin() to authenticated;
grant execute on function public.update_my_profile(text, text) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'workspace_state'
    ) then
      execute 'alter publication supabase_realtime add table public.workspace_state';
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'user_state'
    ) then
      execute 'alter publication supabase_realtime add table public.user_state';
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles'
    ) then
      execute 'alter publication supabase_realtime add table public.profiles';
    end if;
  end if;
end;
$$;
