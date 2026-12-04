

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://pjwvnhsjkptigomxjvto.supabase.co";

// Debe ser la clave larga "anon public" que empieza con eyJ...
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqd3ZuaHNqa3B0aWdvbXhqdnRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIxNTE4OTQsImV4cCI6MjEwNzcyNzg5NH0.EblpyvynApYKhp_Cu_K2jblYoMEs4oiASxO1mb_YDeA";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);