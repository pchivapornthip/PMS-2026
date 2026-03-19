export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string
          emp_code: string
          first_name: string
          last_name: string
          email: string
          department: string | null
          position: string | null
          role: 'employee' | 'manager' | 'hr' | 'admin'
          manager_id: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          emp_code: string
          first_name: string
          last_name: string
          email: string
          department?: string | null
          position?: string | null
          role?: 'employee' | 'manager' | 'hr' | 'admin'
          manager_id?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          emp_code?: string
          first_name?: string
          last_name?: string
          email?: string
          department?: string | null
          position?: string | null
          role?: 'employee' | 'manager' | 'hr' | 'admin'
          manager_id?: string | null
          is_active?: boolean
          updated_at?: string
        }
      }
      kpi_targets: {
        Row: {
          id: string
          employee_id: string
          period_year: number
          period_half: 1 | 2
          kpi_name: string
          weight: number
          target_value: number | null
          unit: string | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          period_year: number
          period_half: 1 | 2
          kpi_name: string
          weight: number
          target_value?: number | null
          unit?: string | null
          description?: string | null
        }
        Update: {
          employee_id?: string
          period_year?: number
          period_half?: 1 | 2
          kpi_name?: string
          weight?: number
          target_value?: number | null
          unit?: string | null
          description?: string | null
          updated_at?: string
        }
      }
      kpi_results: {
        Row: {
          id: string
          kpi_target_id: string
          employee_id: string
          actual_value: number | null
          score: number | null
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          kpi_target_id: string
          employee_id: string
          actual_value?: number | null
          score?: number | null
          remarks?: string | null
        }
        Update: {
          actual_value?: number | null
          score?: number | null
          remarks?: string | null
          updated_at?: string
        }
      }
      okr_targets: {
        Row: {
          id: string
          employee_id: string
          period_year: number
          period_quarter: 1 | 2 | 3 | 4
          objective: string
          key_result: string
          weight: number | null
          target_value: number | null
          unit: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          period_year: number
          period_quarter: 1 | 2 | 3 | 4
          objective: string
          key_result: string
          weight?: number | null
          target_value?: number | null
          unit?: string | null
        }
        Update: {
          employee_id?: string
          period_year?: number
          period_quarter?: 1 | 2 | 3 | 4
          objective?: string
          key_result?: string
          weight?: number | null
          target_value?: number | null
          unit?: string | null
          updated_at?: string
        }
      }
      okr_results: {
        Row: {
          id: string
          okr_target_id: string
          employee_id: string
          actual_value: number | null
          score: number | null
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          okr_target_id: string
          employee_id: string
          actual_value?: number | null
          score?: number | null
          remarks?: string | null
        }
        Update: {
          actual_value?: number | null
          score?: number | null
          remarks?: string | null
          updated_at?: string
        }
      }
      behavior_targets: {
        Row: {
          id: string
          behavior_name: string
          description: string | null
          weight: number
          period_year: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          behavior_name: string
          description?: string | null
          weight: number
          period_year: number
          is_active?: boolean
        }
        Update: {
          behavior_name?: string
          description?: string | null
          weight?: number
          period_year?: number
          is_active?: boolean
          updated_at?: string
        }
      }
      evaluation_scores: {
        Row: {
          id: string
          employee_id: string
          behavior_target_id: string
          period_year: number
          score: number | null
          evaluator_id: string | null
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          behavior_target_id: string
          period_year: number
          score?: number | null
          evaluator_id?: string | null
          remarks?: string | null
        }
        Update: {
          score?: number | null
          evaluator_id?: string | null
          remarks?: string | null
          updated_at?: string
        }
      }
      pe_summary: {
        Row: {
          id: string
          employee_id: string
          period_year: number
          period_half: 1 | 2
          kpi_score: number | null
          okr_score: number | null
          behavior_score: number | null
          total_score: number | null
          grade: string | null
          status: 'draft' | 'submitted' | 'approved' | 'rejected'
          submitted_at: string | null
          approved_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          period_year: number
          period_half: 1 | 2
          kpi_score?: number | null
          okr_score?: number | null
          behavior_score?: number | null
          total_score?: number | null
          grade?: string | null
          status?: 'draft' | 'submitted' | 'approved' | 'rejected'
        }
        Update: {
          kpi_score?: number | null
          okr_score?: number | null
          behavior_score?: number | null
          total_score?: number | null
          grade?: string | null
          status?: 'draft' | 'submitted' | 'approved' | 'rejected'
          submitted_at?: string | null
          approved_at?: string | null
          updated_at?: string
        }
      }
      final_scores: {
        Row: {
          id: string
          employee_id: string
          period_year: number
          h1_score: number | null
          h2_score: number | null
          annual_score: number | null
          grade: string | null
          bonus_multiplier: number | null
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          period_year: number
          h1_score?: number | null
          h2_score?: number | null
          annual_score?: number | null
          grade?: string | null
          bonus_multiplier?: number | null
          remarks?: string | null
        }
        Update: {
          h1_score?: number | null
          h2_score?: number | null
          annual_score?: number | null
          grade?: string | null
          bonus_multiplier?: number | null
          remarks?: string | null
          updated_at?: string
        }
      }
      approval_log: {
        Row: {
          id: string
          reference_id: string
          reference_type: string
          employee_id: string | null
          approver_id: string | null
          action: 'submit' | 'approve' | 'reject' | 'revise'
          remarks: string | null
          created_at: string
        }
        Insert: {
          id?: string
          reference_id: string
          reference_type: string
          employee_id?: string | null
          approver_id?: string | null
          action: 'submit' | 'approve' | 'reject' | 'revise'
          remarks?: string | null
        }
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Employee = Database['public']['Tables']['employees']['Row']
export type EmployeeInsert = Database['public']['Tables']['employees']['Insert']
export type EmployeeUpdate = Database['public']['Tables']['employees']['Update']

export type KpiTarget = Database['public']['Tables']['kpi_targets']['Row']
export type KpiResult = Database['public']['Tables']['kpi_results']['Row']
export type OkrTarget = Database['public']['Tables']['okr_targets']['Row']
export type OkrResult = Database['public']['Tables']['okr_results']['Row']
export type BehaviorTarget = Database['public']['Tables']['behavior_targets']['Row']
export type EvaluationScore = Database['public']['Tables']['evaluation_scores']['Row']
export type PeSummary = Database['public']['Tables']['pe_summary']['Row']
export type FinalScore = Database['public']['Tables']['final_scores']['Row']
export type ApprovalLog = Database['public']['Tables']['approval_log']['Row']
