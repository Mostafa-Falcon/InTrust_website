import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://kgakvohamxyksxbigxhk.supabase.co";
const supabaseAnonKey = "sb_publishable_hWc34SKEfyZKGrK1CraLmg_CpvT8C3E";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
