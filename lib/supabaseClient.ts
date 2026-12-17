import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://kgakvohamxyksxbigxhk.supabase.co";
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_hWc34SKEfyZKGrK1CraLmg_CpvT8C3E";

// The publishable key is intended for client-side use. Database access is
// protected by Row Level Security; never place a secret/service key here.
export const supabase =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey)
    : null;
