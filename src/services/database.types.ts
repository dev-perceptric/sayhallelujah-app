/**
 * Types for the SayHallelujah Supabase database, matching server/supabase/migrations.
 * Update this file whenever a migration changes a table the app uses.
 */
export type WallTopicDb = 'Healing' | 'Family' | 'Work' | 'Thanks' | 'Other';
export type PostStatus = 'pending' | 'approved' | 'rejected' | 'hidden';

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ModerationRow = {
  id: string;
  display_name: string;
  topic: WallTopicDb;
  body: string;
  status: PostStatus;
  report_count: number;
  prayer_count: number;
  created_at: string;
  reasons: string[];
};

export type Database = {
  public: {
    Tables: {
      wall_posts: {
        Row: {
          id: string;
          display_name: string;
          topic: WallTopicDb;
          body: string;
          status: PostStatus;
          prayer_count: number;
          created_at: string;
          answered_at: string | null;
          answer_note: string | null;
        };
        Insert: { display_name?: string; topic?: WallTopicDb; body: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      wall_prayers: {
        Row: { post_id: string; user_id: string; created_at: string };
        Insert: { post_id: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      wall_reports: {
        Row: { post_id: string; reporter_id: string; reason: string | null; created_at: string };
        Insert: { post_id: string; reason?: string | null };
        Update: Record<string, never>;
        Relationships: [];
      };
      user_blocks: {
        Row: { blocker_id: string; blocked_id: string; created_at: string; display_name: string | null };
        Insert: { blocked_id: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      picks: {
        Row: {
          id: string;
          kind: string;
          topic: string;
          title: string;
          artist: string | null;
          year: string | null;
          why: string;
          art: string | null;
          preview: string | null;
          apple_url: string | null;
          photo: string | null;
          sort: number;
          active: boolean;
        };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      user_state: {
        Row: { user_id: string; data: Json; updated_at: string };
        Insert: { data: Json };
        Update: { data: Json };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      block_author: { Args: { post_id: string }; Returns: undefined };
      delete_my_account: { Args: Record<string, never>; Returns: undefined };
      is_moderator: { Args: Record<string, never>; Returns: boolean };
      moderation_queue: { Args: Record<string, never>; Returns: ModerationRow[] };
      moderate_post: { Args: { post_id: string; new_status: PostStatus }; Returns: undefined };
      mark_answered: { Args: { post_id: string; note?: string | null }; Returns: undefined };
      register_push_token: { Args: { token: string; wall_alerts: boolean }; Returns: undefined };
      remove_push_token: { Args: { token: string }; Returns: undefined };
    };
    Enums: { wall_topic: WallTopicDb; post_status: PostStatus };
    CompositeTypes: Record<string, never>;
  };
};
