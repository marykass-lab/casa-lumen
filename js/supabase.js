
// Conexão com o banco de dados Casa Lúmen

const SUPABASE_URL = "https://azfkuiqlpkbhdhojiklk.supabase.co";
const SUPABASE_KEY = "Csb_publishable_-5LLic23NNsgWPpzaMNokA_yk6WhFCK";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
