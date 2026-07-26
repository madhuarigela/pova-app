export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string | null
          avg_cycle_length: number | null
          avg_period_length: number | null
          pregnancy_mode: boolean
          dark_mode_preference: "light" | "dark" | "system" | null
          locale: string | null
          onboarding_completed_at: string | null
          date_of_birth: string | null
          height_cm: number | null
          weight_kg: number | null
          health_preferences: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name?: string | null
          avg_cycle_length?: number | null
          avg_period_length?: number | null
          pregnancy_mode?: boolean
          dark_mode_preference?: "light" | "dark" | "system" | null
          locale?: string | null
          onboarding_completed_at?: string | null
          date_of_birth?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          health_preferences?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string | null
          avg_cycle_length?: number | null
          avg_period_length?: number | null
          pregnancy_mode?: boolean
          dark_mode_preference?: "light" | "dark" | "system" | null
          locale?: string | null
          onboarding_completed_at?: string | null
          date_of_birth?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          health_preferences?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      cycle_logs: {
        Row: {
          id: string
          user_id: string
          start_date: string
          end_date: string | null
          flow_intensity: "spotting" | "light" | "medium" | "heavy" | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          start_date: string
          end_date?: string | null
          flow_intensity?: "spotting" | "light" | "medium" | "heavy" | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          start_date?: string
          end_date?: string | null
          flow_intensity?: "spotting" | "light" | "medium" | "heavy" | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      symptom_logs: {
        Row: {
          id: string
          user_id: string
          log_date: string
          symptoms: string[] | null
          mood: string | null
          energy_level: number | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          log_date: string
          symptoms?: string[] | null
          mood?: string | null
          energy_level?: number | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          log_date?: string
          symptoms?: string[] | null
          mood?: string | null
          energy_level?: number | null
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      care_circle_members: {
        Row: {
          id: string
          owner_id: string
          member_user_id: string | null
          invited_email: string
          permissions: Record<string, boolean>
          status: "pending" | "accepted" | "revoked"
          created_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          member_user_id?: string | null
          invited_email: string
          permissions?: Record<string, boolean>
          status?: "pending" | "accepted" | "revoked"
          created_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          member_user_id?: string | null
          invited_email?: string
          permissions?: Record<string, boolean>
          status?: "pending" | "accepted" | "revoked"
          created_at?: string
        }
        Relationships: []
      }
      chat_logs: {
        Row: {
          id: string
          user_id: string
          role: "user" | "assistant"
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: "user" | "assistant"
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: "user" | "assistant"
          content?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
