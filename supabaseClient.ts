import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://xznboljbzjdzagirpygy.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_0dLNOv14qZa1yxWZLZNrAw_7zyzfQ0K";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
