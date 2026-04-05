import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type InventoryItem = {
  id: string;
  code: string;
  label: string;
  type: string;
  subtype: string;
  spec: string | null;
  length_ft: number | null;
  condition: string | null;
  location: string | null;
  assigned_to: string | null;
  notes: string | null;
  created_at: string;
};
