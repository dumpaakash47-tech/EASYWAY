import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          phone?: string | null;
          updated_at?: string;
        };
      };
      workers: {
        Row: {
          id: string;
          user_id: string | null;
          full_name: string;
          phone: string;
          category: string;
          locality: string;
          address: string;
          pincode: string;
          work_description: string;
          hourly_rate: number;
          latitude: number | null;
          longitude: number | null;
          availability: Record<string, string[]>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          full_name: string;
          phone: string;
          category: string;
          locality: string;
          address: string;
          pincode: string;
          work_description: string;
          hourly_rate?: number;
          latitude?: number | null;
          longitude?: number | null;
          availability?: Record<string, string[]>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          full_name?: string;
          phone?: string;
          category?: string;
          locality?: string;
          address?: string;
          pincode?: string;
          work_description?: string;
          hourly_rate?: number;
          latitude?: number | null;
          longitude?: number | null;
          availability?: Record<string, string[]>;
          updated_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          customer_id: string;
          worker_id: string;
          booking_date: string;
          time_slot: string;
          hours: number;
          total_cost: number;
          status: string;
          payment_status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          worker_id: string;
          booking_date: string;
          time_slot: string;
          hours?: number;
          total_cost: number;
          status?: string;
          payment_status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          worker_id?: string;
          booking_date?: string;
          time_slot?: string;
          hours?: number;
          total_cost?: number;
          status?: string;
          payment_status?: string;
          updated_at?: string;
        };
      };
      feedback: {
        Row: {
          id: string;
          booking_id: string;
          customer_id: string;
          worker_id: string;
          rating: number;
          comment: string;
          issue_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          customer_id: string;
          worker_id: string;
          rating: number;
          comment?: string;
          issue_type?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          customer_id?: string;
          worker_id?: string;
          rating?: number;
          comment?: string;
          issue_type?: string;
        };
      };
    };
  };
};
