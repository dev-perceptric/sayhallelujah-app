/**
 * Types for the SayHallelujah Supabase database, matching server/supabase/migrations.
 * Update this file whenever a migration changes a table the app uses.
 */
export type WallTopicDb = 'Healing' | 'Family' | 'Work' | 'Thanks' | 'Other';
export type PostStatus = 'pending' | 'approved' | 'rejected' | 'hidden';

export type CircleRole = 'owner' | 'member';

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

export type CircleReviewRow = {
  id: string;
  display_name: string;
  body: string;
  answer_note: string | null;
  created_at: string;
  report_count: number;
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
      circles: {
        Row: { id: string; name: string; invite_code: string; owner_id: string | null; created_at: string };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      circle_members: {
        Row: { circle_id: string; user_id: string; display_name: string; role: CircleRole; joined_at: string };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      circle_posts: {
        Row: {
          id: string;
          circle_id: string;
          user_id: string;
          display_name: string;
          body: string;
          prayer_count: number;
          answered_at: string | null;
          answer_note: string | null;
          created_at: string;
        };
        Insert: { circle_id: string; display_name: string; body: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      circle_prayers: {
        Row: { post_id: string; user_id: string; created_at: string };
        Insert: { post_id: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      circle_blocks: {
        Row: { blocker_id: string; blocked_id: string; display_name: string; created_at: string };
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
      create_circle: { Args: { name: string; display_name: string }; Returns: string };
      join_circle: { Args: { code: string; display_name: string }; Returns: string | null };
      leave_circle: { Args: { circle_id: string }; Returns: undefined };
      remove_circle_member: { Args: { circle_id: string; member_id: string }; Returns: undefined };
      reset_circle_code: { Args: { circle_id: string }; Returns: string };
      rename_circle: { Args: { circle_id: string; name: string }; Returns: undefined };
      ask_is_open: { Args: Record<string, never>; Returns: boolean };
      report_circle_post: { Args: { post_id: string; reason: string }; Returns: undefined };
      block_circle_member: { Args: { circle_id: string; member_id: string }; Returns: undefined };
      circle_review_queue: { Args: Record<string, never>; Returns: CircleReviewRow[] };
      moderate_circle_post: { Args: { post_id: string; remove: boolean }; Returns: undefined };
      mark_circle_answered: { Args: { post_id: string; note?: string | null }; Returns: undefined };
    };
    Enums: { wall_topic: WallTopicDb; post_status: PostStatus };
    CompositeTypes: Record<string, never>;
  };
};
