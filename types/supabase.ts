export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      agent_configs: {
        Row: {
          avatar_style: string | null;
          client_id: string;
          id: string;
          knowledge_base_text: string | null;
          qualification_questions: Json | null;
          system_prompt: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_style?: string | null;
          client_id: string;
          id?: string;
          knowledge_base_text?: string | null;
          qualification_questions?: Json | null;
          system_prompt?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_style?: string | null;
          client_id?: string;
          id?: string;
          knowledge_base_text?: string | null;
          qualification_questions?: Json | null;
          system_prompt?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "agent_configs_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: true;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          }
        ];
      };
      clients: {
        Row: {
          company: string | null;
          created_at: string;
          email: string;
          id: string;
          name: string;
        };
        Insert: {
          company?: string | null;
          created_at?: string;
          email: string;
          id: string;
          name: string;
        };
        Update: {
          company?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "clients_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      demo_sessions: {
        Row: {
          client_id: string;
          company: string | null;
          created_at: string;
          duration_seconds: number | null;
          id: string;
          intent: Database["public"]["Enums"]["IntentType"] | null;
          next_step: Database["public"]["Enums"]["NextStepType"] | null;
          prospect_email: string | null;
          prospect_name: string | null;
          score: number | null;
        };
        Insert: {
          client_id: string;
          company?: string | null;
          created_at?: string;
          duration_seconds?: number | null;
          id?: string;
          intent?: Database["public"]["Enums"]["IntentType"] | null;
          next_step?: Database["public"]["Enums"]["NextStepType"] | null;
          prospect_email?: string | null;
          prospect_name?: string | null;
          score?: number | null;
        };
        Update: {
          client_id?: string;
          company?: string | null;
          created_at?: string;
          duration_seconds?: number | null;
          id?: string;
          intent?: Database["public"]["Enums"]["IntentType"] | null;
          next_step?: Database["public"]["Enums"]["NextStepType"] | null;
          prospect_email?: string | null;
          prospect_name?: string | null;
          score?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "demo_sessions_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          }
        ];
      };
      transcripts: {
        Row: {
          content: string;
          id: string;
          role: string;
          session_id: string;
          timestamp: string;
        };
        Insert: {
          content: string;
          id?: string;
          role: string;
          session_id: string;
          timestamp?: string;
        };
        Update: {
          content?: string;
          id?: string;
          role?: string;
          session_id?: string;
          timestamp?: string;
        };
        Relationships: [
          {
            foreignKeyName: "transcripts_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "demo_sessions";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      IntentType: "high" | "medium" | "low";
      NextStepType: "book_call" | "self_serve" | "nurture";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
