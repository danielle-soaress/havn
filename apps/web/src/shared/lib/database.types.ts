
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "alert_events": {
                  Row: {
                    "actor_id": string | null,"alert_id": string,"event_type": string,"id": number,"org_id": string,"payload": NonNullable<Json>,"recorded_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id"?: string | null,"alert_id": string,"event_type": string,"id"?: never,"org_id": string,"payload"?: NonNullable<Json>,"recorded_at"?: string
                  }
                  Update: {
                    "actor_id"?: string | null,"alert_id"?: string,"event_type"?: string,"id"?: never,"org_id"?: string,"payload"?: NonNullable<Json>,"recorded_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "alert_events_org_id_alert_id_fkey"
      columns: ["org_id","alert_id"]
isOneToOne: false
      referencedRelation: "alerts"
      referencedColumns: ["org_id","id"]
    },{
      foreignKeyName: "alert_events_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"alert_positions": {
                  Row: {
                    "alert_id": string,"gps_accuracy_m": number | null,"latitude": number,"longitude": number,"org_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alert_id": string,"gps_accuracy_m"?: number | null,"latitude": number,"longitude": number,"org_id": string
                  }
                  Update: {
                    "alert_id"?: string,"gps_accuracy_m"?: number | null,"latitude"?: number,"longitude"?: number,"org_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "alert_positions_org_id_alert_id_fkey"
      columns: ["org_id","alert_id"]
isOneToOne: false
      referencedRelation: "alerts"
      referencedColumns: ["org_id","id"]
    },{
      foreignKeyName: "alert_positions_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"alert_snapshots": {
                  Row: {
                    "alert_id": string,"captured_at": string,"evidence_hash": string,"hand_box": Json | null,"org_id": string,"path": string,"request_id": string | null,"seq": number
                  }
                  ComputedFields: never
                  Insert: {
                    "alert_id": string,"captured_at": string,"evidence_hash": string,"hand_box"?: Json | null,"org_id": string,"path": string,"request_id"?: string | null,"seq": number
                  }
                  Update: {
                    "alert_id"?: string,"captured_at"?: string,"evidence_hash"?: string,"hand_box"?: Json | null,"org_id"?: string,"path"?: string,"request_id"?: string | null,"seq"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "alert_snapshots_org_id_alert_id_fkey"
      columns: ["org_id","alert_id"]
isOneToOne: false
      referencedRelation: "alerts"
      referencedColumns: ["org_id","id"]
    },{
      foreignKeyName: "alert_snapshots_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"alerts": {
                  Row: {
                    "assigned_at": string | null,"assigned_to": string | null,"case_id": string | null,"confirmed_at": string | null,"created_at": string,"detected_at": string,"ended_at": string | null,"help_called_at": string | null,"id": string,"operator_seen_at": string | null,"org_id": string,"org_notified_at": string | null,"point_id": string,"rules_version": string,"status": string,"trigger_type": string,"unit_notified_at": string | null,"waiting_since": string
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_at"?: string | null,"assigned_to"?: string | null,"case_id"?: string | null,"confirmed_at"?: string | null,"created_at"?: string,"detected_at": string,"ended_at"?: string | null,"help_called_at"?: string | null,"id": string,"operator_seen_at"?: string | null,"org_id": string,"org_notified_at"?: string | null,"point_id": string,"rules_version": string,"status"?: string,"trigger_type": string,"unit_notified_at"?: string | null,"waiting_since"?: string
                  }
                  Update: {
                    "assigned_at"?: string | null,"assigned_to"?: string | null,"case_id"?: string | null,"confirmed_at"?: string | null,"created_at"?: string,"detected_at"?: string,"ended_at"?: string | null,"help_called_at"?: string | null,"id"?: string,"operator_seen_at"?: string | null,"org_id"?: string,"org_notified_at"?: string | null,"point_id"?: string,"rules_version"?: string,"status"?: string,"trigger_type"?: string,"unit_notified_at"?: string | null,"waiting_since"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "alerts_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "alerts_org_id_point_id_fkey"
      columns: ["org_id","point_id"]
isOneToOne: false
      referencedRelation: "points"
      referencedColumns: ["org_id","id"]
    }
                  ]
                },"demo_limits": {
                  Row: {
                    "alerts_per_day": number,"lifetime_days": number,"only_row": boolean,"operators": number,"points": number,"units": number
                  }
                  ComputedFields: never
                  Insert: {
                    "alerts_per_day": number,"lifetime_days": number,"only_row"?: boolean,"operators": number,"points": number,"units": number
                  }
                  Update: {
                    "alerts_per_day"?: number,"lifetime_days"?: number,"only_row"?: boolean,"operators"?: number,"points"?: number,"units"?: number
                  }
                  Relationships: [
                    
                  ]
                },"locations": {
                  Row: {
                    "address": string | null,"archived_at": string | null,"city": string | null,"created_at": string,"id": string,"latitude": number | null,"location_type": string,"longitude": number | null,"name": string,"org_id": string,"state": string | null,"unit_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"archived_at"?: string | null,"city"?: string | null,"created_at"?: string,"id"?: string,"latitude"?: number | null,"location_type": string,"longitude"?: number | null,"name": string,"org_id": string,"state"?: string | null,"unit_id"?: string | null
                  }
                  Update: {
                    "address"?: string | null,"archived_at"?: string | null,"city"?: string | null,"created_at"?: string,"id"?: string,"latitude"?: number | null,"location_type"?: string,"longitude"?: number | null,"name"?: string,"org_id"?: string,"state"?: string | null,"unit_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "locations_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "locations_org_id_unit_id_fkey"
      columns: ["org_id","unit_id"]
isOneToOne: false
      referencedRelation: "units"
      referencedColumns: ["org_id","id"]
    }
                  ]
                },"memberships": {
                  Row: {
                    "created_at": string,"id": string,"org_id": string,"role": string,"unit_id": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"org_id": string,"role": string,"unit_id"?: string | null,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"org_id"?: string,"role"?: string,"unit_id"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "memberships_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "memberships_org_id_unit_id_fkey"
      columns: ["org_id","unit_id"]
isOneToOne: false
      referencedRelation: "units"
      referencedColumns: ["org_id","id"]
    }
                  ]
                },"organization_settings": {
                  Row: {
                    "alert_escalate_minutes": number,"alert_repeat_minutes": number,"alert_resolve_minutes": number,"confirmation_preset": string,"display_labels": NonNullable<Json>,"extra_snapshots_max": number,"late_alert_minutes": number,"operator_offline_minutes": number,"org_id": string,"retention_days": number,"retry_window_hours": number,"timezone": string,"updated_at": string,"updated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "alert_escalate_minutes"?: number,"alert_repeat_minutes"?: number,"alert_resolve_minutes"?: number,"confirmation_preset"?: string,"display_labels"?: NonNullable<Json>,"extra_snapshots_max"?: number,"late_alert_minutes"?: number,"operator_offline_minutes"?: number,"org_id": string,"retention_days"?: number,"retry_window_hours"?: number,"timezone"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Update: {
                    "alert_escalate_minutes"?: number,"alert_repeat_minutes"?: number,"alert_resolve_minutes"?: number,"confirmation_preset"?: string,"display_labels"?: NonNullable<Json>,"extra_snapshots_max"?: number,"late_alert_minutes"?: number,"operator_offline_minutes"?: number,"org_id"?: string,"retention_days"?: number,"retry_window_hours"?: number,"timezone"?: string,"updated_at"?: string,"updated_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "organization_settings_org_id_fkey"
      columns: ["org_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"organizations": {
                  Row: {
                    "created_at": string,"id": string,"is_demo": boolean,"name": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_demo"?: boolean,"name": string,"status"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_demo"?: boolean,"name"?: string,"status"?: string
                  }
                  Relationships: [
                    
                  ]
                },"points": {
                  Row: {
                    "app_version": string | null,"auth_user_id": string | null,"created_at": string,"hardware_model": string | null,"id": string,"last_seen_at": string | null,"location_id": string,"name": string,"node_type": string | null,"org_id": string,"rules_override": Json | null,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "app_version"?: string | null,"auth_user_id"?: string | null,"created_at"?: string,"hardware_model"?: string | null,"id"?: string,"last_seen_at"?: string | null,"location_id": string,"name": string,"node_type"?: string | null,"org_id": string,"rules_override"?: Json | null,"status"?: string
                  }
                  Update: {
                    "app_version"?: string | null,"auth_user_id"?: string | null,"created_at"?: string,"hardware_model"?: string | null,"id"?: string,"last_seen_at"?: string | null,"location_id"?: string,"name"?: string,"node_type"?: string | null,"org_id"?: string,"rules_override"?: Json | null,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "points_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "points_org_id_location_id_fkey"
      columns: ["org_id","location_id"]
isOneToOne: false
      referencedRelation: "locations"
      referencedColumns: ["org_id","id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name": string,"id": string
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string,"id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"units": {
                  Row: {
                    "archived_at": string | null,"created_at": string,"id": string,"kind": string | null,"name": string,"org_id": string,"parent_id": string | null,"path": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string | null,"name": string,"org_id": string,"parent_id"?: string | null,"path": unknown
                  }
                  Update: {
                    "archived_at"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string | null,"name"?: string,"org_id"?: string,"parent_id"?: string | null,"path"?: unknown
                  }
                  Relationships: [
                    {
      foreignKeyName: "units_org_id_fkey"
      columns: ["org_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "units_org_id_parent_id_fkey"
      columns: ["org_id","parent_id"]
isOneToOne: false
      referencedRelation: "units"
      referencedColumns: ["org_id","id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_alert_snapshot":
{ Args: { "captured_at": string,"evidence_hash": string,"hand_box"?: Json,"signal_id": string,"snapshot_path": string }; Returns: number
                           },
"add_location":
{ Args: { "address"?: string,"location_name": string,"location_type": string,"point_names": (string)[],"unit_id"?: string }; Returns: {
              "point_id": string,"point_name": string
            }[]
                           },
"add_operator":
{ Args: { "operator_id": string,"operator_name": string,"organization_id": string }; Returns: undefined
                           },
"add_points":
{ Args: { "location_id": string,"point_names": (string)[] }; Returns: {
              "point_id": string,"point_name": string
            }[]
                           },
"check_credential":
{ Args: Record<PropertyKey, never>; Returns: {
              "location_name": string,"point_id": string,"point_name": string
            }[]
                           },
"connect_device":
{ Args: { "node_type": string }; Returns: undefined
                           },
"create_credentials":
{ Args: { "pin_attempt": string,"point_ids": (string)[] }; Returns: {
              "credential": string,"pin_answer": string,"point_id": string
            }[]
                           },
"create_pin":
{ Args: { "pin": string }; Returns: undefined
                           },
"enter_pin":
{ Args: { "pin": string }; Returns: string
                           },
"finish_case":
{ Args: { "alert_id": string,"outcome": string }; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"former_operator":
{ Args: { "operator_email": string,"organization_id": string }; Returns: string
                           },
"has_pin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"keep_handling_case":
{ Args: { "alert_id": string }; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"leave_case_open":
{ Args: Record<PropertyKey, never>; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"list_operators":
{ Args: Record<PropertyKey, never>; Returns: {
              "awaiting_first_access": boolean,"email": string,"full_name": string,"role": string,"user_id": string
            }[]
                           },
"managed_organization":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"mark_as_another_case":
{ Args: { "alert_id": string }; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"mark_as_same_case":
{ Args: { "alert_id": string }; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"must_create_password":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"point_heartbeat":
{ Args: Record<PropertyKey, never>; Returns: {
              "confirmation_preset": string,"in_vehicle": boolean,"org_id": string,"point_name": string,"server_time": string
            }[]
                           },
"record_emergency_call":
{ Args: { "alert_id": string,"called_number": string }; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"record_snapshots_viewed":
{ Args: { "alert_id": string }; Returns: undefined
                           },
"remove_operator":
{ Args: { "operator_id": string }; Returns: undefined
                           },
"request_snapshot":
{ Args: { "alert_id": string }; Returns: string
                           },
"save_alert_settings":
{ Args: { "alert_escalate_minutes": number,"alert_repeat_minutes": number,"alert_resolve_minutes": number,"confirmation_preset": string,"extra_snapshots_max": number,"late_alert_minutes": number,"operator_offline_minutes": number,"retention_days": number,"retry_window_hours": number }; Returns: undefined
                           },
"save_organization":
{ Args: { "display_labels": Json,"organization_name": string,"time_zone": string }; Returns: undefined
                           },
"send_requested_snapshot":
{ Args: { "captured_at": string,"evidence_hash": string,"request_id": string,"snapshot_path": string }; Returns: number
                           },
"server_time":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"submit_alert":
{ Args: { "detected_at": string,"evidence_hash": string,"gps_accuracy_m"?: number,"hand_box"?: Json,"latitude"?: number,"longitude"?: number,"preset": string,"rules_version": string,"signal_id": string,"snapshot_path": string }; Returns: string
                           },
"take_alert":
{ Args: { "alert_id": string }; Returns: {
              "assigned_at": string | null,
"assigned_to": string | null,
"case_id": string | null,
"confirmed_at": string | null,
"created_at": string,
"detected_at": string,
"ended_at": string | null,
"help_called_at": string | null,
"id": string,
"operator_seen_at": string | null,
"org_id": string,
"org_notified_at": string | null,
"point_id": string,
"rules_version": string,
"status": string,
"trigger_type": string,
"unit_notified_at": string | null,
"waiting_since": string
            }
                          SetofOptions: {
        from: "*"
        to: "alerts"
        isOneToOne: true
        isSetofReturn: false
      } }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
