// Hand-written to match supabase/migrations. Once the project is linked,
// regenerate with `npm run db:types` and this file will be overwritten.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      cafes: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          address: string;
          suburb: string;
          latitude: number | null;
          longitude: number | null;
          google_maps_url: string | null;
          website_url: string | null;
          instagram_handle: string | null;
          image_path: string | null;
          categories: string[];
          tags: string[];
          influencer_links: Json;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          address: string;
          suburb: string;
          latitude?: number | null;
          longitude?: number | null;
          google_maps_url?: string | null;
          website_url?: string | null;
          instagram_handle?: string | null;
          image_path?: string | null;
          categories?: string[];
          tags?: string[];
          influencer_links?: Json;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          address?: string;
          suburb?: string;
          latitude?: number | null;
          longitude?: number | null;
          google_maps_url?: string | null;
          website_url?: string | null;
          instagram_handle?: string | null;
          image_path?: string | null;
          categories?: string[];
          tags?: string[];
          influencer_links?: Json;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];
