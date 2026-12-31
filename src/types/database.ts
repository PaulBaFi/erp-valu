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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      appointment_history: {
        Row: {
          action: string
          appointment_id: string
          changed_at: string
          changed_by: string | null
          details: NonNullable<Json>
          id: string
          new_status: string | null
          old_status: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          appointment_id: string
          changed_at?: string
          changed_by?: string | null
          details?: NonNullable<Json>
          id?: string
          new_status?: string | null
          old_status?: string | null
          reason?: string | null
        }
        Update: {
          action?: string
          appointment_id?: string
          changed_at?: string
          changed_by?: string | null
          details?: NonNullable<Json>
          id?: string
          new_status?: string | null
          old_status?: string | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointment_history_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_items: {
        Row: {
          appointment_id: string
          created_at: string
          ends_at: string
          id: string
          notes: string | null
          quantity: number
          service_id: string
          service_name_snapshot: string
          specialist_id: string | null
          starts_at: string
          status: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          created_at?: string
          ends_at: string
          id?: string
          notes?: string | null
          quantity?: number
          service_id: string
          service_name_snapshot: string
          specialist_id?: string | null
          starts_at: string
          status?: string
          unit_price: number
        }
        Update: {
          appointment_id?: string
          created_at?: string
          ends_at?: string
          id?: string
          notes?: string | null
          quantity?: number
          service_id?: string
          service_name_snapshot?: string
          specialist_id?: string | null
          starts_at?: string
          status?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "appointment_items_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_items_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_packages: {
        Row: {
          appointment_id: string
          created_at: string
          id: string
          package_name_snapshot: string
          package_version_id: string
          price_snapshot: number
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          created_at?: string
          id?: string
          package_name_snapshot: string
          package_version_id: string
          price_snapshot: number
        }
        Update: {
          appointment_id?: string
          created_at?: string
          id?: string
          package_name_snapshot?: string
          package_version_id?: string
          price_snapshot?: number
        }
        Relationships: [
          {
            foreignKeyName: "appointment_packages_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_packages_package_version_id_fkey"
            columns: ["package_version_id"]
            isOneToOne: false
            referencedRelation: "package_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          appointment_number: number
          cancellation_reason: string | null
          cancelled_at: string | null
          confirmed_at: string | null
          created_at: string
          created_by: string | null
          customer_id: string
          customer_notes: string | null
          id: string
          internal_notes: string | null
          requested_at: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_number?: never
          cancellation_reason?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          created_by?: string | null
          customer_id: string
          customer_notes?: string | null
          id?: string
          internal_notes?: string | null
          requested_at?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_number?: never
          cancellation_reason?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          created_by?: string | null
          customer_id?: string
          customer_notes?: string | null
          id?: string
          internal_notes?: string | null
          requested_at?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          actor_id: string | null
          id: number
          new_data: Json | null
          occurred_at: string
          old_data: Json | null
          operation: string
          record_id: string | null
          request_id: string | null
          table_name: string
          table_schema: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          id?: never
          new_data?: Json | null
          occurred_at?: string
          old_data?: Json | null
          operation: string
          record_id?: string | null
          request_id?: string | null
          table_name: string
          table_schema: string
        }
        Update: {
          actor_id?: string | null
          id?: never
          new_data?: Json | null
          occurred_at?: string
          old_data?: Json | null
          operation?: string
          record_id?: string | null
          request_id?: string | null
          table_name?: string
          table_schema?: string
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          created_at: string
          customer_name: string
          email: string | null
          id: string
          message: string | null
          phone: string
          preferred_time: string | null
          privacy_accepted: boolean
          requested_date: string
          service_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email?: string | null
          id?: string
          message?: string | null
          phone: string
          preferred_time?: string | null
          privacy_accepted?: boolean
          requested_date: string
          service_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string | null
          id?: string
          message?: string | null
          phone?: string
          preferred_time?: string | null
          privacy_accepted?: boolean
          requested_date?: string
          service_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      business_metrics: {
        Row: {
          calculated_at: string
          dimension: NonNullable<Json>
          id: string
          metric_code: string
          metric_value: number
          period_end: string
          period_start: string
        }
        ComputedFields: never
        Insert: {
          calculated_at?: string
          dimension?: NonNullable<Json>
          id?: string
          metric_code: string
          metric_value: number
          period_end: string
          period_start: string
        }
        Update: {
          calculated_at?: string
          dimension?: NonNullable<Json>
          id?: string
          metric_code?: string
          metric_value?: number
          period_end?: string
          period_start?: string
        }
        Relationships: []
      }
      business_private_settings: {
        Row: {
          business_settings_id: string
          legal_name: string | null
          tax_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_settings_id: string
          legal_name?: string | null
          tax_id?: string | null
          updated_at?: string
        }
        Update: {
          business_settings_id?: string
          legal_name?: string | null
          tax_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_private_settings_business_settings_id_fkey"
            columns: ["business_settings_id"]
            isOneToOne: true
            referencedRelation: "business_settings"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          accent_color: string
          address: string
          city: string
          country_code: string
          created_at: string
          currency: string
          description: string | null
          id: string
          mission: string | null
          opening_hours: NonNullable<Json>
          primary_color: string
          region: string
          secondary_color: string
          slogan: string | null
          timezone: string
          trade_name: string
          updated_at: string
          vision: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          address?: string
          city?: string
          country_code?: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          mission?: string | null
          opening_hours?: NonNullable<Json>
          primary_color?: string
          region?: string
          secondary_color?: string
          slogan?: string | null
          timezone?: string
          trade_name?: string
          updated_at?: string
          vision?: string | null
        }
        Update: {
          accent_color?: string
          address?: string
          city?: string
          country_code?: string
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          mission?: string | null
          opening_hours?: NonNullable<Json>
          primary_color?: string
          region?: string
          secondary_color?: string
          slogan?: string | null
          timezone?: string
          trade_name?: string
          updated_at?: string
          vision?: string | null
        }
        Relationships: []
      }
      cash_movements: {
        Row: {
          amount: number
          cash_register_id: string
          created_at: string
          created_by: string | null
          description: string
          direction: string
          expense_id: string | null
          id: string
          movement_type: string
          occurred_at: string
          payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          cash_register_id: string
          created_at?: string
          created_by?: string | null
          description: string
          direction: string
          expense_id?: string | null
          id?: string
          movement_type: string
          occurred_at?: string
          payment_id?: string | null
        }
        Update: {
          amount?: number
          cash_register_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          direction?: string
          expense_id?: string | null
          id?: string
          movement_type?: string
          occurred_at?: string
          payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_cash_register_id_fkey"
            columns: ["cash_register_id"]
            isOneToOne: false
            referencedRelation: "cash_registers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_expense_fk"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_registers: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          closing_amount: number | null
          created_at: string
          id: string
          name: string
          notes: string | null
          opened_at: string | null
          opened_by: string | null
          opening_amount: number
          status: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          closing_amount?: number | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          opened_at?: string | null
          opened_by?: string | null
          opening_amount?: number
          status?: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          closing_amount?: number | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          opened_at?: string | null
          opened_by?: string | null
          opening_amount?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_registers_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_registers_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_rules: {
        Row: {
          calculation_type: string
          calculation_value: number
          created_at: string
          id: string
          is_active: boolean
          name: string
          service_id: string | null
          specialist_id: string | null
          valid_from: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          calculation_type: string
          calculation_value: number
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          service_id?: string | null
          specialist_id?: string | null
          valid_from?: string
          valid_until?: string | null
        }
        Update: {
          calculation_type?: string
          calculation_value?: number
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          service_id?: string | null
          specialist_id?: string | null
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commission_rules_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_rules_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_channels: {
        Row: {
          channel_type: string
          created_at: string
          id: string
          is_primary: boolean
          is_public: boolean
          label: string | null
          sort_order: number
          value: string
        }
        ComputedFields: never
        Insert: {
          channel_type: string
          created_at?: string
          id?: string
          is_primary?: boolean
          is_public?: boolean
          label?: string | null
          sort_order?: number
          value: string
        }
        Update: {
          channel_type?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          is_public?: boolean
          label?: string | null
          sort_order?: number
          value?: string
        }
        Relationships: []
      }
      customer_consents: {
        Row: {
          consent_type: string
          customer_id: string
          evidence_path: string | null
          granted: boolean
          id: string
          policy_version: string | null
          purpose: string
          recorded_at: string
          recorded_by: string | null
        }
        ComputedFields: never
        Insert: {
          consent_type: string
          customer_id: string
          evidence_path?: string | null
          granted: boolean
          id?: string
          policy_version?: string | null
          purpose: string
          recorded_at?: string
          recorded_by?: string | null
        }
        Update: {
          consent_type?: string
          customer_id?: string
          evidence_path?: string | null
          granted?: boolean
          id?: string
          policy_version?: string | null
          purpose?: string
          recorded_at?: string
          recorded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_consents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_consents_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_preferences: {
        Row: {
          created_at: string
          customer_id: string
          id: string
          preference_key: string
          preference_value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          id?: string
          preference_key: string
          preference_value: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          id?: string
          preference_key?: string
          preference_value?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_preferences_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_risk_scores: {
        Row: {
          calculated_at: string
          customer_id: string
          factors: NonNullable<Json>
          id: string
          model_version: string
          risk_score: number
        }
        ComputedFields: never
        Insert: {
          calculated_at?: string
          customer_id: string
          factors?: NonNullable<Json>
          id?: string
          model_version: string
          risk_score: number
        }
        Update: {
          calculated_at?: string
          customer_id?: string
          factors?: NonNullable<Json>
          id?: string
          model_version?: string
          risk_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "customer_risk_scores_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          birth_date: string | null
          created_at: string
          created_by: string | null
          document_number: string | null
          document_type: string | null
          email: string | null
          first_name: string
          id: string
          is_active: boolean
          last_name: string
          notes: string | null
          phone: string | null
          profile_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string
          created_by?: string | null
          document_number?: string | null
          document_type?: string | null
          email?: string | null
          first_name: string
          id?: string
          is_active?: boolean
          last_name: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          updated_at?: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string
          created_by?: string | null
          document_number?: string | null
          document_type?: string | null
          email?: string | null
          first_name?: string
          id?: string
          is_active?: boolean
          last_name?: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string | null
          currency: string
          description: string
          expense_number: number
          id: string
          incurred_at: string
          payment_method: string | null
          status: string
          supplier_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          created_by?: string | null
          currency?: string
          description: string
          expense_number?: never
          id?: string
          incurred_at?: string
          payment_method?: string | null
          status?: string
          supplier_id?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string
          expense_number?: never
          id?: string
          incurred_at?: string
          payment_method?: string | null
          status?: string
          supplier_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      forecasts: {
        Row: {
          generated_at: string
          id: string
          lower_bound: number | null
          metadata: NonNullable<Json>
          model_code: string
          model_version: string
          predicted_value: number
          target_code: string
          target_period_end: string
          target_period_start: string
          upper_bound: number | null
        }
        ComputedFields: never
        Insert: {
          generated_at?: string
          id?: string
          lower_bound?: number | null
          metadata?: NonNullable<Json>
          model_code: string
          model_version: string
          predicted_value: number
          target_code: string
          target_period_end: string
          target_period_start: string
          upper_bound?: number | null
        }
        Update: {
          generated_at?: string
          id?: string
          lower_bound?: number | null
          metadata?: NonNullable<Json>
          model_code?: string
          model_version?: string
          predicted_value?: number
          target_code?: string
          target_period_end?: string
          target_period_start?: string
          upper_bound?: number | null
        }
        Relationships: []
      }
      goods_receipt_items: {
        Row: {
          goods_receipt_id: string
          id: string
          purchase_order_item_id: string
          quantity_received: number
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          goods_receipt_id: string
          id?: string
          purchase_order_item_id: string
          quantity_received: number
          unit_cost: number
        }
        Update: {
          goods_receipt_id?: string
          id?: string
          purchase_order_item_id?: string
          quantity_received?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipt_items_goods_receipt_id_fkey"
            columns: ["goods_receipt_id"]
            isOneToOne: false
            referencedRelation: "goods_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_purchase_order_item_id_fkey"
            columns: ["purchase_order_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_receipts: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          purchase_order_id: string
          receipt_number: number
          received_at: string
          received_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          purchase_order_id: string
          receipt_number?: never
          received_at?: string
          received_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          purchase_order_id?: string
          receipt_number?: never
          received_at?: string
          received_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipts_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          movement_type: string
          occurred_at: string
          product_id: string
          quantity: number
          reason: string
          reference_id: string | null
          reference_type: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          movement_type: string
          occurred_at?: string
          product_id: string
          quantity: number
          reason: string
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          movement_type?: string
          occurred_at?: string
          product_id?: string
          quantity?: number
          reason?: string
          reference_id?: string | null
          reference_type?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          alt_text: string | null
          bucket_id: string
          created_at: string
          created_by: string | null
          id: string
          is_public: boolean
          media_type: string | null
          object_path: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          bucket_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_public?: boolean
          media_type?: string | null
          object_path: string
        }
        Update: {
          alt_text?: string | null
          bucket_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_public?: boolean
          media_type?: string | null
          object_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_templates: {
        Row: {
          body: string
          channel: string
          code: string
          id: string
          is_active: boolean
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          channel: string
          code: string
          id?: string
          is_active?: boolean
          subject?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          channel?: string
          code?: string
          id?: string
          is_active?: boolean
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          channel: string
          created_at: string
          customer_id: string | null
          error_message: string | null
          id: string
          payload: NonNullable<Json>
          provider_message_id: string | null
          recipient: string | null
          scheduled_at: string | null
          sent_at: string | null
          status: string
          template_code: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          customer_id?: string | null
          error_message?: string | null
          id?: string
          payload?: NonNullable<Json>
          provider_message_id?: string | null
          recipient?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          template_code?: string | null
          user_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          customer_id?: string | null
          error_message?: string | null
          id?: string
          payload?: NonNullable<Json>
          provider_message_id?: string | null
          recipient?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          template_code?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      package_components: {
        Row: {
          component_name: string
          id: string
          notes: string | null
          package_id: string
          service_id: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          component_name: string
          id?: string
          notes?: string | null
          package_id: string
          service_id?: string | null
          sort_order?: number
        }
        Update: {
          component_name?: string
          id?: string
          notes?: string | null
          package_id?: string
          service_id?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_components_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_components_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      package_items: {
        Row: {
          id: string
          package_version_id: string
          quantity: number
          service_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          package_version_id: string
          quantity?: number
          service_id: string
          sort_order?: number
        }
        Update: {
          id?: string
          package_version_id?: string
          quantity?: number
          service_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_items_package_version_id_fkey"
            columns: ["package_version_id"]
            isOneToOne: false
            referencedRelation: "package_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      package_versions: {
        Row: {
          created_at: string
          currency: string
          id: string
          notes: string | null
          package_id: string
          price: number
          valid_from: string
          valid_until: string | null
          version_number: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          package_id: string
          price: number
          valid_from?: string
          valid_until?: string | null
          version_number: number
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          package_id?: string
          price?: number
          valid_from?: string
          valid_until?: string | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "package_versions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
        ]
      }
      packages: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          public_visible: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          public_visible?: boolean
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          public_visible?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      payment_reversals: {
        Row: {
          amount: number
          id: string
          payment_id: string
          reason: string
          reversed_at: string
          reversed_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          id?: string
          payment_id: string
          reason: string
          reversed_at?: string
          reversed_by?: string | null
        }
        Update: {
          amount?: number
          id?: string
          payment_id?: string
          reason?: string
          reversed_at?: string
          reversed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_reversals_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reversals_reversed_by_fkey"
            columns: ["reversed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          appointment_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          customer_id: string | null
          evidence_path: string | null
          external_reference: string | null
          id: string
          method: string
          notes: string | null
          payment_number: number
          received_at: string
          sale_id: string | null
          status: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          appointment_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id?: string | null
          evidence_path?: string | null
          external_reference?: string | null
          id?: string
          method: string
          notes?: string | null
          payment_number?: never
          received_at?: string
          sale_id?: string | null
          status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount?: number
          appointment_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id?: string | null
          evidence_path?: string | null
          external_reference?: string | null
          id?: string
          method?: string
          notes?: string | null
          payment_number?: never
          received_at?: string
          sale_id?: string | null
          status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          code: string
          description: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description?: string | null
          id?: string
        }
        Update: {
          code?: string
          description?: string | null
          id?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          description: string | null
          id: string
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          brand: string | null
          category_id: string | null
          cost_price: number
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          minimum_stock: number
          name: string
          presentation: string | null
          sale_price: number | null
          sku: string | null
          stock_on_hand: number
          stock_reserved: number
          tracks_expiration: boolean
          unit: string
          updated_at: string
          usage_internal: boolean
          usage_sale: boolean
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category_id?: string | null
          cost_price?: number
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          minimum_stock?: number
          name: string
          presentation?: string | null
          sale_price?: number | null
          sku?: string | null
          stock_on_hand?: number
          stock_reserved?: number
          tracks_expiration?: boolean
          unit?: string
          updated_at?: string
          usage_internal?: boolean
          usage_sale?: boolean
        }
        Update: {
          brand?: string | null
          category_id?: string | null
          cost_price?: number
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          minimum_stock?: number
          name?: string
          presentation?: string | null
          sale_price?: number | null
          sku?: string | null
          stock_on_hand?: number
          stock_reserved?: number
          tracks_expiration?: boolean
          unit?: string
          updated_at?: string
          usage_internal?: boolean
          usage_sale?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      promotion_packages: {
        Row: {
          package_id: string
          promotion_id: string
        }
        ComputedFields: never
        Insert: {
          package_id: string
          promotion_id: string
        }
        Update: {
          package_id?: string
          promotion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_packages_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_packages_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_services: {
        Row: {
          promotion_id: string
          service_id: string
        }
        ComputedFields: never
        Insert: {
          promotion_id: string
          service_id: string
        }
        Update: {
          promotion_id?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_services_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          ends_at: string | null
          id: string
          is_active: boolean
          name: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          ends_at?: string | null
          id?: string
          is_active?: boolean
          name: string
          starts_at: string
        }
        Update: {
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean
          name?: string
          starts_at?: string
        }
        Relationships: []
      }
      purchase_order_items: {
        Row: {
          id: string
          product_id: string
          purchase_order_id: string
          quantity_ordered: number
          quantity_received: number
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_id: string
          purchase_order_id: string
          quantity_ordered: number
          quantity_received?: number
          unit_cost: number
        }
        Update: {
          id?: string
          product_id?: string
          purchase_order_id?: string
          quantity_ordered?: number
          quantity_received?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          expected_at: string | null
          id: string
          notes: string | null
          order_number: number
          ordered_at: string | null
          purchase_request_id: string | null
          status: string
          subtotal: number
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          expected_at?: string | null
          id?: string
          notes?: string | null
          order_number?: never
          ordered_at?: string | null
          purchase_request_id?: string | null
          status?: string
          subtotal?: number
          supplier_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          expected_at?: string | null
          id?: string
          notes?: string | null
          order_number?: never
          ordered_at?: string | null
          purchase_request_id?: string | null
          status?: string
          subtotal?: number
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_purchase_request_id_fkey"
            columns: ["purchase_request_id"]
            isOneToOne: false
            referencedRelation: "purchase_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_request_items: {
        Row: {
          id: string
          notes: string | null
          product_id: string
          purchase_request_id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          notes?: string | null
          product_id: string
          purchase_request_id: string
          quantity: number
        }
        Update: {
          id?: string
          notes?: string | null
          product_id?: string
          purchase_request_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "purchase_request_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_request_items_purchase_request_id_fkey"
            columns: ["purchase_request_id"]
            isOneToOne: false
            referencedRelation: "purchase_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_requests: {
        Row: {
          created_at: string
          id: string
          reason: string | null
          request_number: number
          requested_at: string
          requested_by: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason?: string | null
          request_number?: never
          requested_at?: string
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string | null
          request_number?: never
          requested_at?: string
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requests_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          permission_id: string
          role_id: string
        }
        Update: {
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          created_at: string
          description: string | null
          id: string
          is_system: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          is_system?: boolean
          name?: string
        }
        Relationships: []
      }
      sale_items: {
        Row: {
          description_snapshot: string
          discount: number
          id: string
          item_type: string
          line_total: number
          package_version_id: string | null
          product_id: string | null
          quantity: number
          sale_id: string
          service_id: string | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          description_snapshot: string
          discount?: number
          id?: string
          item_type: string
          line_total: number
          package_version_id?: string | null
          product_id?: string | null
          quantity: number
          sale_id: string
          service_id?: string | null
          unit_price: number
        }
        Update: {
          description_snapshot?: string
          discount?: number
          id?: string
          item_type?: string
          line_total?: number
          package_version_id?: string | null
          product_id?: string | null
          quantity?: number
          sale_id?: string
          service_id?: string | null
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_package_version_id_fkey"
            columns: ["package_version_id"]
            isOneToOne: false
            referencedRelation: "package_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          appointment_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          customer_id: string | null
          discount_total: number
          id: string
          notes: string | null
          sale_date: string
          sale_number: number
          status: string
          subtotal: number
          tax_total: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id?: string | null
          discount_total?: number
          id?: string
          notes?: string | null
          sale_date?: string
          sale_number?: never
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          customer_id?: string | null
          discount_total?: number
          id?: string
          notes?: string | null
          sale_date?: string
          sale_number?: never
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      security_events: {
        Row: {
          details: NonNullable<Json>
          event_type: string
          id: number
          occurred_at: string
          severity: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          event_type: string
          id?: never
          occurred_at?: string
          severity?: string
          user_id?: string | null
        }
        Update: {
          details?: NonNullable<Json>
          event_type?: string
          id?: never
          occurred_at?: string
          severity?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "security_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      service_prices: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          id: string
          price: number
          service_id: string
          valid_from: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          price: number
          service_id: string
          valid_from?: string
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          price?: number
          service_id?: string
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_prices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_prices_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      service_products: {
        Row: {
          estimated_quantity: number | null
          notes: string | null
          product_id: string
          service_id: string
        }
        ComputedFields: never
        Insert: {
          estimated_quantity?: number | null
          notes?: string | null
          product_id: string
          service_id: string
        }
        Update: {
          estimated_quantity?: number | null
          notes?: string | null
          product_id?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_products_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          buffer_minutes: number
          category_id: string | null
          code: string | null
          created_at: string
          description: string | null
          duration_minutes: number | null
          id: string
          is_active: boolean
          name: string
          observations: string | null
          pricing_type: string
          public_visible: boolean
          requires_specialist: boolean
          subcategory: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buffer_minutes?: number
          category_id?: string | null
          code?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          name: string
          observations?: string | null
          pricing_type?: string
          public_visible?: boolean
          requires_specialist?: boolean
          subcategory?: string | null
          updated_at?: string
        }
        Update: {
          buffer_minutes?: number
          category_id?: string | null
          code?: string | null
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_active?: boolean
          name?: string
          observations?: string | null
          pricing_type?: string
          public_visible?: boolean
          requires_specialist?: boolean
          subcategory?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      social_links: {
        Row: {
          id: string
          is_active: boolean
          platform: string
          sort_order: number
          url: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean
          platform: string
          sort_order?: number
          url: string
        }
        Update: {
          id?: string
          is_active?: boolean
          platform?: string
          sort_order?: number
          url?: string
        }
        Relationships: []
      }
      specialist_absences: {
        Row: {
          created_at: string
          created_by: string | null
          ends_at: string
          id: string
          reason: string | null
          specialist_id: string
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ends_at: string
          id?: string
          reason?: string | null
          specialist_id: string
          starts_at: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ends_at?: string
          id?: string
          reason?: string | null
          specialist_id?: string
          starts_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_absences_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_absences_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_commissions: {
        Row: {
          base_amount: number
          commission_amount: number
          commission_rule_id: string | null
          created_at: string
          id: string
          sale_item_id: string
          specialist_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          base_amount: number
          commission_amount: number
          commission_rule_id?: string | null
          created_at?: string
          id?: string
          sale_item_id: string
          specialist_id: string
          status?: string
        }
        Update: {
          base_amount?: number
          commission_amount?: number
          commission_rule_id?: string | null
          created_at?: string
          id?: string
          sale_item_id?: string
          specialist_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_commissions_commission_rule_id_fkey"
            columns: ["commission_rule_id"]
            isOneToOne: false
            referencedRelation: "commission_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_commissions_sale_item_id_fkey"
            columns: ["sale_item_id"]
            isOneToOne: false
            referencedRelation: "sale_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_commissions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_services: {
        Row: {
          is_active: boolean
          service_id: string
          specialist_id: string
        }
        ComputedFields: never
        Insert: {
          is_active?: boolean
          service_id: string
          specialist_id: string
        }
        Update: {
          is_active?: boolean
          service_id?: string
          specialist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_services_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_settlements: {
        Row: {
          created_at: string
          created_by: string | null
          deductions: number
          gross_amount: number
          id: string
          net_amount: number
          paid_at: string | null
          period_end: string
          period_start: string
          specialist_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deductions?: number
          gross_amount?: number
          id?: string
          net_amount?: number
          paid_at?: string | null
          period_end: string
          period_start: string
          specialist_id: string
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deductions?: number
          gross_amount?: number
          id?: string
          net_amount?: number
          paid_at?: string | null
          period_end?: string
          period_start?: string
          specialist_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_settlements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_settlements_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_specialties: {
        Row: {
          specialist_id: string
          specialty_id: string
        }
        ComputedFields: never
        Insert: {
          specialist_id: string
          specialty_id: string
        }
        Update: {
          specialist_id?: string
          specialty_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_specialties_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_specialties_specialty_id_fkey"
            columns: ["specialty_id"]
            isOneToOne: false
            referencedRelation: "specialties"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_work_schedules: {
        Row: {
          effective_from: string
          effective_until: string | null
          ends_at: string
          id: string
          is_active: boolean
          specialist_id: string
          starts_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          effective_from?: string
          effective_until?: string | null
          ends_at: string
          id?: string
          is_active?: boolean
          specialist_id: string
          starts_at: string
          weekday: number
        }
        Update: {
          effective_from?: string
          effective_until?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean
          specialist_id?: string
          starts_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "specialist_work_schedules_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialists: {
        Row: {
          avatar_path: string | null
          created_at: string
          document_number: string | null
          document_type: string | null
          email: string | null
          end_date: string | null
          engagement_type: string
          first_name: string
          id: string
          last_name: string
          notes: string | null
          phone: string | null
          profile_id: string | null
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          document_number?: string | null
          document_type?: string | null
          email?: string | null
          end_date?: string | null
          engagement_type: string
          first_name: string
          id?: string
          last_name: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          document_number?: string | null
          document_type?: string | null
          email?: string | null
          end_date?: string | null
          engagement_type?: string
          first_name?: string
          id?: string
          last_name?: string
          notes?: string | null
          phone?: string | null
          profile_id?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      specialties: {
        Row: {
          description: string | null
          id: string
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      supplier_blackout_dates: {
        Row: {
          blackout_date: string
          id: string
          reason: string | null
          supplier_id: string
        }
        ComputedFields: never
        Insert: {
          blackout_date: string
          id?: string
          reason?: string | null
          supplier_id: string
        }
        Update: {
          blackout_date?: string
          id?: string
          reason?: string | null
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_blackout_dates_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_products: {
        Row: {
          last_cost: number | null
          lead_time_days: number | null
          product_id: string
          supplier_id: string
          supplier_sku: string | null
        }
        ComputedFields: never
        Insert: {
          last_cost?: number | null
          lead_time_days?: number | null
          product_id: string
          supplier_id: string
          supplier_sku?: string | null
        }
        Update: {
          last_cost?: number | null
          lead_time_days?: number | null
          product_id?: string
          supplier_id?: string
          supplier_sku?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_service_days: {
        Row: {
          end_time: string | null
          start_time: string | null
          supplier_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_time?: string | null
          start_time?: string | null
          supplier_id: string
          weekday: number
        }
        Update: {
          end_time?: string | null
          start_time?: string | null
          supplier_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "supplier_service_days_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          business_name: string
          contact_name: string | null
          created_at: string
          email: string | null
          estimated_dispatch_days: number | null
          id: string
          is_active: boolean
          notes: string | null
          payment_terms: string | null
          phone: string | null
          shipping_method: string | null
          tax_id: string | null
          transport_details: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_name: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          estimated_dispatch_days?: number | null
          id?: string
          is_active?: boolean
          notes?: string | null
          payment_terms?: string | null
          phone?: string | null
          shipping_method?: string | null
          tax_id?: string | null
          transport_details?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          business_name?: string
          contact_name?: string | null
          created_at?: string
          email?: string | null
          estimated_dispatch_days?: number | null
          id?: string
          is_active?: boolean
          notes?: string | null
          payment_terms?: string | null
          phone?: string | null
          shipping_method?: string | null
          tax_id?: string | null
          transport_details?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      business_public_profile: {
        Row: {
          accent_color: string | null
          address: string | null
          city: string | null
          country_code: string | null
          currency: string | null
          description: string | null
          mission: string | null
          opening_hours: Json | null
          primary_color: string | null
          region: string | null
          secondary_color: string | null
          slogan: string | null
          timezone: string | null
          trade_name: string | null
          vision: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          address?: string | null
          city?: string | null
          country_code?: string | null
          currency?: string | null
          description?: string | null
          mission?: string | null
          opening_hours?: Json | null
          primary_color?: string | null
          region?: string | null
          secondary_color?: string | null
          slogan?: string | null
          timezone?: string | null
          trade_name?: string | null
          vision?: string | null
        }
        Update: {
          accent_color?: string | null
          address?: string | null
          city?: string | null
          country_code?: string | null
          currency?: string | null
          description?: string | null
          mission?: string | null
          opening_hours?: Json | null
          primary_color?: string | null
          region?: string | null
          secondary_color?: string | null
          slogan?: string | null
          timezone?: string | null
          trade_name?: string | null
          vision?: string | null
        }
        Relationships: []
      }
      customer_service_cards: {
        Row: {
          appointment_id: string | null
          appointment_item_id: string | null
          customer_id: string | null
          ends_at: string | null
          first_name: string | null
          last_name: string | null
          phone: string | null
          service_name_snapshot: string | null
          service_status: string | null
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          appointment_item_id?: string | null
          customer_id?: string | null
          ends_at?: string | null
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          service_name_snapshot?: string | null
          service_status?: string | null
          starts_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          appointment_item_id?: string | null
          customer_id?: string | null
          ends_at?: string | null
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          service_name_snapshot?: string | null
          service_status?: string | null
          starts_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_assign_user_role: {
        Args: { p_role_id: string; p_user_id: string }
        Returns: undefined
      }
      admin_list_users: {
        Args: {
          p_page?: number
          p_page_size?: number
          p_query?: string
          p_role_id?: string
          p_sort?: string
          p_status?: string
        }
        Returns: Json
      }
      admin_remove_user_role: {
        Args: { p_role_id: string; p_user_id: string }
        Returns: undefined
      }
      admin_set_user_active: {
        Args: { p_active: boolean; p_user_id: string }
        Returns: undefined
      }
      admin_update_role_permissions: {
        Args: { p_permission_ids: string[]; p_role_id: string }
        Returns: undefined
      }
      admin_update_user_profile: {
        Args: { p_full_name: string; p_phone?: string; p_user_id: string }
        Returns: undefined
      }
      list_customers: {
        Args: {
          p_page?: number
          p_page_size?: number
          p_query?: string
          p_sort?: string
          p_status?: string
        }
        Returns: Json
      }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
