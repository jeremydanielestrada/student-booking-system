export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          created_at: string
          end_at: string
          id: string
          meeting_url: string | null
          start_at: string
          status: Database['public']['Enums']['appointment_status']
          student_id: string
          student_notes: string | null
          teacher_notes: string | null
          topic: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_at: string
          id?: string
          meeting_url?: string | null
          start_at: string
          status?: Database['public']['Enums']['appointment_status']
          student_id: string
          student_notes?: string | null
          teacher_notes?: string | null
          topic?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_at?: string
          id?: string
          meeting_url?: string | null
          start_at?: string
          status?: Database['public']['Enums']['appointment_status']
          student_id?: string
          student_notes?: string | null
          teacher_notes?: string | null
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'appointments_student_id_fkey'
            columns: ['student_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      availability_rules: {
        Row: {
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean
          start_time: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_active?: boolean
          start_time: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean
          start_time?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          role: Database['public']['Enums']['user_role']
          timezone: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          role?: Database['public']['Enums']['user_role']
          timezone?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: Database['public']['Enums']['user_role']
          timezone?: string
        }
        Relationships: []
      }
      teacher_student_notes: {
        Row: {
          notes: string
          student_id: string
          teacher_id: string
        }
        Insert: {
          notes?: string
          student_id: string
          teacher_id: string
        }
        Update: {
          notes?: string
          student_id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'teacher_student_notes_student_id_fkey'
            columns: ['student_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'teacher_student_notes_teacher_id_fkey'
            columns: ['teacher_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      time_off: {
        Row: {
          created_at: string
          end_at: string
          id: string
          reason: string | null
          start_at: string
        }
        Insert: {
          created_at?: string
          end_at: string
          id?: string
          reason?: string | null
          start_at: string
        }
        Update: {
          created_at?: string
          end_at?: string
          id?: string
          reason?: string | null
          start_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_busy_slots: {
        Args: { range_end: string; range_start: string }
        Returns: {
          end_at: string
          start_at: string
        }[]
      }
      get_teacher_timezone: { Args: Record<PropertyKey, never>; Returns: string }
      is_teacher: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      appointment_status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
      user_role: 'student' | 'teacher'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof DatabaseWithoutInternals, 'public'>]

export type Tables<
  TableName extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views']),
> = (DefaultSchema['Tables'] & DefaultSchema['Views'])[TableName] extends {
  Row: infer Row
}
  ? Row
  : never

export type TablesInsert<TableName extends keyof DefaultSchema['Tables']> =
  DefaultSchema['Tables'][TableName] extends { Insert: infer Insert } ? Insert : never

export type TablesUpdate<TableName extends keyof DefaultSchema['Tables']> =
  DefaultSchema['Tables'][TableName] extends { Update: infer Update } ? Update : never

export type Enums<EnumName extends keyof DefaultSchema['Enums']> = DefaultSchema['Enums'][EnumName]
