import type { SupabaseClient } from '@supabase/supabase-js';
import { StudentPermissions, User } from '../types';
import type { Database } from '../lib/supabase';
import { AppStorage } from './storage';
import {
  createEmptyUserStudyState,
  EMPTY_WORKSPACE,
  parseUserStudyState,
  parseWorkspaceState,
  serializeJson,
  UserStudyState,
  WorkspaceState
} from './cloudData';

type CloudProfile = Database['public']['Tables']['profiles']['Row'];

const defaultPermissions: StudentPermissions = {
  canCreateSubjects: false,
  canEditSyllabus: true,
  canAddExercises: true,
  canLogErrors: true,
  canUseStudyMode: true,
  canExportBackup: true
};

const parsePermissions = (value: CloudProfile['permissions']): StudentPermissions => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return defaultPermissions;
  }
  const permissions = value as Record<string, unknown>;
  return {
    canCreateSubjects: permissions.canCreateSubjects === true,
    canEditSyllabus: permissions.canEditSyllabus === true,
    canAddExercises: permissions.canAddExercises === true,
    canLogErrors: permissions.canLogErrors === true,
    canUseStudyMode: permissions.canUseStudyMode === true,
    canExportBackup: permissions.canExportBackup === true
  };
};

export const toUser = (profile: CloudProfile): User => ({
  id: profile.id,
  email: profile.email,
  name: profile.name,
  role: profile.role,
  career: profile.career,
  avatarColor: profile.avatar_color,
  permissions: parsePermissions(profile.permissions),
  status: profile.status,
  enrolledSubjectIds: [],
  createdAt: profile.created_at
});

export const saveWorkspace = async (
  client: SupabaseClient<Database>,
  workspace: WorkspaceState
): Promise<void> => {
  const { error } = await client
    .from('workspace_state')
    .upsert({ id: 'main', data: serializeJson(workspace), updated_at: new Date().toISOString() });
  if (error) throw error;
};

export const loadWorkspace = async (
  client: SupabaseClient<Database>,
  user: User
): Promise<WorkspaceState> => {
  const { data: row, error } = await client
    .from('workspace_state')
    .select('data')
    .eq('id', 'main')
    .maybeSingle();
  if (error) throw error;

  if (!row) {
    if (user.role !== 'admin') {
      return EMPTY_WORKSPACE;
    }
    const seeded: WorkspaceState = {
      subjects: AppStorage.getSubjects(),
      sections: AppStorage.getSections()
    };
    await saveWorkspace(client, seeded);
    return seeded;
  }

  const workspace = parseWorkspaceState(row.data);
  if (user.role === 'admin' && workspace.subjects.length === 0 && workspace.sections.length === 0) {
    const seeded: WorkspaceState = {
      subjects: AppStorage.getSubjects(),
      sections: AppStorage.getSections()
    };
    await saveWorkspace(client, seeded);
    return seeded;
  }
  return workspace;
};

export const saveUserState = async (
  client: SupabaseClient<Database>,
  userId: string,
  state: UserStudyState
): Promise<void> => {
  const { error } = await client
    .from('user_state')
    .upsert({ user_id: userId, data: serializeJson(state), updated_at: new Date().toISOString() });
  if (error) throw error;
};

export const loadUserState = async (
  client: SupabaseClient<Database>,
  user: User
): Promise<UserStudyState> => {
  const { data: row, error } = await client
    .from('user_state')
    .select('data')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (!row) {
    const initial = createEmptyUserStudyState(user.name, user.career);
    await saveUserState(client, user.id, initial);
    return initial;
  }
  return parseUserStudyState(row.data);
};

export const loadProfiles = async (client: SupabaseClient<Database>): Promise<User[]> => {
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data.map(toUser);
};

export const loadAdminStudyStates = async (
  client: SupabaseClient<Database>
): Promise<{ userId: string; state: UserStudyState }[]> => {
  const { data, error } = await client.from('user_state').select('user_id,data');
  if (error) throw error;
  return data.map(row => ({ userId: row.user_id, state: parseUserStudyState(row.data) }));
};
