import { createClient } from '@supabase/supabase-js';
import type { Json } from '../utils/cloudData';

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string;
          email: string;
          name: string;
          career: string;
          role: 'admin' | 'student';
          status: 'active' | 'suspended';
          avatar_color: string;
          permissions: Json;
          created_at: string;
        },
        {
          id: string;
          email: string;
          name?: string;
          career?: string;
          role?: 'admin' | 'student';
          status?: 'active' | 'suspended';
          avatar_color?: string;
          permissions?: Json;
        }
      >;
      workspace_state: Table<
        { id: string; data: Json; updated_at: string },
        { id: string; data: Json; updated_at?: string }
      >;
      user_state: Table<
        { user_id: string; data: Json; updated_at: string },
        { user_id: string; data: Json; updated_at?: string }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      is_active_member: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_workspace_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      update_my_profile: { Args: { p_name: string; p_career: string }; Returns: undefined };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  : null;
