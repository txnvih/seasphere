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
      cities: {
        Row: {
          created_at: string
          id: string
          lat: number
          lng: number
          name: string
          pollution_index: number
          pollution_level: string
          population: number
          state: string
          type: string
          updated_at: string
          water_type: string
        }
        Insert: {
          created_at?: string
          id: string
          lat: number
          lng: number
          name: string
          pollution_index: number
          pollution_level: string
          population: number
          state: string
          type: string
          updated_at?: string
          water_type: string
        }
        Update: {
          created_at?: string
          id?: string
          lat?: number
          lng?: number
          name?: string
          pollution_index?: number
          pollution_level?: string
          population?: number
          state?: string
          type?: string
          updated_at?: string
          water_type?: string
        }
        Relationships: []
      }
      city_images: {
        Row: {
          city_id: string
          created_at: string
          id: string
          image_url: string
        }
        Insert: {
          city_id: string
          created_at?: string
          id?: string
          image_url: string
        }
        Update: {
          city_id?: string
          created_at?: string
          id?: string
          image_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "city_images_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      city_references: {
        Row: {
          city_id: string
          created_at: string
          id: string
          source: string
          title: string
          url: string
        }
        Insert: {
          city_id: string
          created_at?: string
          id?: string
          source: string
          title: string
          url: string
        }
        Update: {
          city_id?: string
          created_at?: string
          id?: string
          source?: string
          title?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "city_references_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_suggestions: {
        Row: {
          city_id: string | null
          content: string
          created_at: string
          id: string
          report_id: string | null
          user_id: string
        }
        Insert: {
          city_id?: string | null
          content: string
          created_at?: string
          id?: string
          report_id?: string | null
          user_id: string
        }
        Update: {
          city_id?: string | null
          content?: string
          created_at?: string
          id?: string
          report_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_suggestions_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_suggestions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "pollution_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      community_messages: {
        Row: {
          city_id: string | null
          content: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          city_id?: string | null
          content: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          city_id?: string | null
          content?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_messages_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_trends: {
        Row: {
          city_id: string
          created_at: string
          id: string
          month: string
          pollution_index: number
        }
        Insert: {
          city_id: string
          created_at?: string
          id?: string
          month: string
          pollution_index: number
        }
        Update: {
          city_id?: string
          created_at?: string
          id?: string
          month?: string
          pollution_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_trends_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      pollution_reports: {
        Row: {
          city_id: string | null
          created_at: string
          description: string
          id: string
          image_url: string | null
          latitude: number | null
          longitude: number | null
          pollution_type: string
          severity: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          city_id?: string | null
          created_at?: string
          description: string
          id?: string
          image_url?: string | null
          latitude?: number | null
          longitude?: number | null
          pollution_type: string
          severity?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          city_id?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          latitude?: number | null
          longitude?: number | null
          pollution_type?: string
          severity?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pollution_reports_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      pollution_sources: {
        Row: {
          city_id: string
          color: string
          created_at: string
          id: string
          percentage: number
          source_name: string
        }
        Insert: {
          city_id: string
          color: string
          created_at?: string
          id?: string
          percentage: number
          source_name: string
        }
        Update: {
          city_id?: string
          color?: string
          created_at?: string
          id?: string
          percentage?: number
          source_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "pollution_sources_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      predictions: {
        Row: {
          city_id: string
          confidence: number | null
          created_at: string
          id: string
          model_used: string | null
          predicted_index: number
          year: number
        }
        Insert: {
          city_id: string
          confidence?: number | null
          created_at?: string
          id?: string
          model_used?: string | null
          predicted_index: number
          year: number
        }
        Update: {
          city_id?: string
          confidence?: number | null
          created_at?: string
          id?: string
          model_used?: string | null
          predicted_index?: number
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "predictions_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weather_forecasts: {
        Row: {
          city_id: string
          contamination_risk: number | null
          created_at: string
          flood_risk_level: string
          forecast_date: string
          humidity: number | null
          id: string
          rainfall: number | null
          temperature: number | null
          wind_speed: number | null
          wqi_score: number | null
        }
        Insert: {
          city_id: string
          contamination_risk?: number | null
          created_at?: string
          flood_risk_level?: string
          forecast_date: string
          humidity?: number | null
          id?: string
          rainfall?: number | null
          temperature?: number | null
          wind_speed?: number | null
          wqi_score?: number | null
        }
        Update: {
          city_id?: string
          contamination_risk?: number | null
          created_at?: string
          flood_risk_level?: string
          forecast_date?: string
          humidity?: number | null
          id?: string
          rainfall?: number | null
          temperature?: number | null
          wind_speed?: number | null
          wqi_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "weather_forecasts_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      yearly_trends: {
        Row: {
          city_id: string
          created_at: string
          id: string
          pollution_index: number
          year: number
        }
        Insert: {
          city_id: string
          created_at?: string
          id?: string
          pollution_index: number
          year: number
        }
        Update: {
          city_id?: string
          created_at?: string
          id?: string
          pollution_index?: number
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "yearly_trends_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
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
    Enums: {},
  },
} as const
