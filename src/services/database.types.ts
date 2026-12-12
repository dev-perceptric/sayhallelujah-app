/**
 * Types for the SayHallelujah Supabase database, matching server/supabase/migrations.
 * Update this file whenever a migration changes a table the app uses.
 */
export type WallTopicDb = 'Healing' | 'Family' | 'Work' | 'Thanks' | 'Other';
export type PostStatus = 'pending' | 'approved' | 'rejected' | 'hidden';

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
    };
    Views: Record<string, never>;
    Functions: {
      block_author: { Args: { post_id: string }; Returns: undefined };
      delete_my_account: { Args: Record<string, never>; Returns: undefined };
    };
    Enums: { wall_topic: WallTopicDb; post_status: PostStatus };
    CompositeTypes: Record<string, never>;
  };
};
