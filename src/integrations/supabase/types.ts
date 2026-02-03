export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          appointment_time: string
          created_at: string
          created_by: string
          doctor_id: string
          duration_minutes: number | null
          id: string
          notes: string | null
          patient_id: string
          reason: string | null
          status: Database["public"]["Enums"]["appointment_status"] | null
          updated_at: string
        }
        Insert: {
          appointment_date: string
          appointment_time: string
          created_at?: string
          created_by: string
          doctor_id: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          patient_id: string
          reason?: string | null
          status?: Database["public"]["Enums"]["appointment_status"] | null
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          appointment_time?: string
          created_at?: string
          created_by?: string
          doctor_id?: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          patient_id?: string
          reason?: string | null
          status?: Database["public"]["Enums"]["appointment_status"] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: Database["public"]["Enums"]["audit_action"]
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          flagged: boolean | null
          id: string
          ip_address: unknown
          risk_score: number | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: Database["public"]["Enums"]["audit_action"]
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          flagged?: boolean | null
          id?: string
          ip_address?: unknown
          risk_score?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["audit_action"]
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          flagged?: boolean | null
          id?: string
          ip_address?: unknown
          risk_score?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      doctors: {
        Row: {
          consultation_fee: number | null
          created_at: string
          department: string | null
          id: string
          is_available: boolean | null
          license_number: string
          specialization: string
          updated_at: string
          user_id: string
        }
        Insert: {
          consultation_fee?: number | null
          created_at?: string
          department?: string | null
          id?: string
          is_available?: boolean | null
          license_number: string
          specialization: string
          updated_at?: string
          user_id: string
        }
        Update: {
          consultation_fee?: number | null
          created_at?: string
          department?: string | null
          id?: string
          is_available?: boolean | null
          license_number?: string
          specialization?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lab_records: {
        Row: {
          created_at: string
          digital_signature: string | null
          id: string
          lab_technician_id: string | null
          notes: string | null
          ordered_by: string | null
          patient_id: string
          reference_range: string | null
          results: string | null
          results_encrypted: string | null
          sample_type: string | null
          signature_timestamp: string | null
          status: string | null
          test_category: string | null
          test_name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          digital_signature?: string | null
          id?: string
          lab_technician_id?: string | null
          notes?: string | null
          ordered_by?: string | null
          patient_id: string
          reference_range?: string | null
          results?: string | null
          results_encrypted?: string | null
          sample_type?: string | null
          signature_timestamp?: string | null
          status?: string | null
          test_category?: string | null
          test_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          digital_signature?: string | null
          id?: string
          lab_technician_id?: string | null
          notes?: string | null
          ordered_by?: string | null
          patient_id?: string
          reference_range?: string | null
          results?: string | null
          results_encrypted?: string | null
          sample_type?: string | null
          signature_timestamp?: string | null
          status?: string | null
          test_category?: string | null
          test_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_records_lab_technician_id_fkey"
            columns: ["lab_technician_id"]
            isOneToOne: false
            referencedRelation: "lab_technicians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_records_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_technicians: {
        Row: {
          certification: string | null
          created_at: string
          id: string
          lab_name: string
          specialization: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          certification?: string | null
          created_at?: string
          id?: string
          lab_name: string
          specialization?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          certification?: string | null
          created_at?: string
          id?: string
          lab_name?: string
          specialization?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      medical_records: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          diagnosis: string | null
          digital_signature: string | null
          doctor_id: string | null
          id: string
          notes_encrypted: string | null
          patient_id: string
          record_type: Database["public"]["Enums"]["record_type"]
          signature_timestamp: string | null
          title: string
          treatment_plan: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          diagnosis?: string | null
          digital_signature?: string | null
          doctor_id?: string | null
          id?: string
          notes_encrypted?: string | null
          patient_id: string
          record_type: Database["public"]["Enums"]["record_type"]
          signature_timestamp?: string | null
          title: string
          treatment_plan?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          diagnosis?: string | null
          digital_signature?: string | null
          doctor_id?: string | null
          id?: string
          notes_encrypted?: string | null
          patient_id?: string
          record_type?: Database["public"]["Enums"]["record_type"]
          signature_timestamp?: string | null
          title?: string
          treatment_plan?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "medical_records_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      medication_schedules: {
        Row: {
          confirmed_by: string | null
          created_at: string
          id: string
          notes: string | null
          prescription_id: string
          reminder_sent: boolean | null
          scheduled_time: string
          status: Database["public"]["Enums"]["medication_status"] | null
          taken_at: string | null
          updated_at: string
          warning_sent: boolean | null
        }
        Insert: {
          confirmed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          prescription_id: string
          reminder_sent?: boolean | null
          scheduled_time: string
          status?: Database["public"]["Enums"]["medication_status"] | null
          taken_at?: string | null
          updated_at?: string
          warning_sent?: boolean | null
        }
        Update: {
          confirmed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          prescription_id?: string
          reminder_sent?: boolean | null
          scheduled_time?: string
          status?: Database["public"]["Enums"]["medication_status"] | null
          taken_at?: string | null
          updated_at?: string
          warning_sent?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "medication_schedules_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          category: string | null
          contraindications: string[] | null
          created_at: string
          description: string | null
          dosage_form: string | null
          generic_name: string | null
          id: string
          manufacturer: string | null
          name: string
          side_effects: string[] | null
          strength: string | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          contraindications?: string[] | null
          created_at?: string
          description?: string | null
          dosage_form?: string | null
          generic_name?: string | null
          id?: string
          manufacturer?: string | null
          name: string
          side_effects?: string[] | null
          strength?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          contraindications?: string[] | null
          created_at?: string
          description?: string | null
          dosage_form?: string | null
          generic_name?: string | null
          id?: string
          manufacturer?: string | null
          name?: string
          side_effects?: string[] | null
          strength?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      nurses: {
        Row: {
          created_at: string
          department: string
          id: string
          license_number: string | null
          shift_end: string
          shift_start: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          department: string
          id?: string
          license_number?: string | null
          shift_end?: string
          shift_start?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          department?: string
          id?: string
          license_number?: string | null
          shift_end?: string
          shift_start?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      otp_codes: {
        Row: {
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          used: boolean | null
          used_at: string | null
          user_id: string
        }
        Insert: {
          code_hash: string
          created_at?: string
          expires_at: string
          id?: string
          used?: boolean | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          used?: boolean | null
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      patient_doctor_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          doctor_id: string
          id: string
          is_primary: boolean | null
          patient_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          doctor_id: string
          id?: string
          is_primary?: boolean | null
          patient_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          doctor_id?: string
          id?: string
          is_primary?: boolean | null
          patient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_doctor_assignments_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_doctor_assignments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          address_encrypted: string | null
          allergies: string[] | null
          blood_type: string | null
          chronic_conditions: string[] | null
          created_at: string
          date_of_birth: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          gender: string | null
          id: string
          insurance_number_encrypted: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address_encrypted?: string | null
          allergies?: string[] | null
          blood_type?: string | null
          chronic_conditions?: string[] | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          gender?: string | null
          id?: string
          insurance_number_encrypted?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address_encrypted?: string | null
          allergies?: string[] | null
          blood_type?: string | null
          chronic_conditions?: string[] | null
          created_at?: string
          date_of_birth?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          gender?: string | null
          id?: string
          insurance_number_encrypted?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prescriptions: {
        Row: {
          created_at: string
          digital_signature: string | null
          doctor_id: string
          dosage: string
          duration_days: number | null
          end_date: string | null
          frequency: string
          id: string
          instructions: string | null
          is_active: boolean | null
          medication_id: string
          patient_id: string
          start_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          digital_signature?: string | null
          doctor_id: string
          dosage: string
          duration_days?: number | null
          end_date?: string | null
          frequency: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
          medication_id: string
          patient_id: string
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          digital_signature?: string | null
          doctor_id?: string
          dosage?: string
          duration_days?: number | null
          end_date?: string | null
          frequency?: string
          id?: string
          instructions?: string | null
          is_active?: boolean | null
          medication_id?: string
          patient_id?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescriptions_doctor_id_fkey"
            columns: ["doctor_id"]
            isOneToOne: false
            referencedRelation: "doctors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_medication_id_fkey"
            columns: ["medication_id"]
            isOneToOne: false
            referencedRelation: "medications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          failed_login_attempts: number | null
          first_name: string | null
          id: string
          is_mfa_enabled: boolean | null
          last_login_at: string | null
          last_name: string | null
          locked_until: string | null
          mfa_verified_at: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          failed_login_attempts?: number | null
          first_name?: string | null
          id?: string
          is_mfa_enabled?: boolean | null
          last_login_at?: string | null
          last_name?: string | null
          locked_until?: string | null
          mfa_verified_at?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          failed_login_attempts?: number | null
          first_name?: string | null
          id?: string
          is_mfa_enabled?: boolean | null
          last_login_at?: string | null
          last_name?: string | null
          locked_until?: string | null
          mfa_verified_at?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_encryption_keys: {
        Row: {
          id: string
          is_active: boolean | null
          key_created_at: string
          key_expires_at: string | null
          public_key: string
          user_id: string
        }
        Insert: {
          id?: string
          is_active?: boolean | null
          key_created_at?: string
          key_expires_at?: string | null
          public_key: string
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean | null
          key_created_at?: string
          key_expires_at?: string | null
          public_key?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_current_doctor_id: { Args: never; Returns: string }
      get_current_patient_id: { Args: never; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_assigned_to_patient: {
        Args: { _patient_id: string }
        Returns: boolean
      }
      is_doctor: { Args: never; Returns: boolean }
      is_lab_technician: { Args: never; Returns: boolean }
      is_nurse: { Args: never; Returns: boolean }
      is_nurse_on_duty: { Args: never; Returns: boolean }
      is_patient: { Args: never; Returns: boolean }
      is_patient_owner: { Args: { _patient_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "doctor" | "nurse" | "lab_technician" | "patient"
      appointment_status:
        | "scheduled"
        | "confirmed"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "no_show"
      audit_action:
        | "create"
        | "read"
        | "update"
        | "delete"
        | "login"
        | "logout"
        | "failed_login"
        | "mfa_verify"
        | "password_change"
        | "access_denied"
      medication_status: "pending" | "taken" | "missed" | "skipped"
      record_type:
        | "consultation"
        | "diagnosis"
        | "treatment"
        | "surgery"
        | "follow_up"
        | "emergency"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "doctor", "nurse", "lab_technician", "patient"],
      appointment_status: [
        "scheduled",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "no_show",
      ],
      audit_action: [
        "create",
        "read",
        "update",
        "delete",
        "login",
        "logout",
        "failed_login",
        "mfa_verify",
        "password_change",
        "access_denied",
      ],
      medication_status: ["pending", "taken", "missed", "skipped"],
      record_type: [
        "consultation",
        "diagnosis",
        "treatment",
        "surgery",
        "follow_up",
        "emergency",
      ],
    },
  },
} as const
