import { createClient, SupabaseClient } from '@supabase/supabase-js';

// We store the config in localStorage so the user can input it in the UI
// without needing to edit the code.
const CFG_KEY_URL = 'beast_supabase_url';
const CFG_KEY_KEY = 'beast_supabase_key';

export const getSupabaseConfig = () => {
  return {
    url: localStorage.getItem(CFG_KEY_URL) || '',
    key: localStorage.getItem(CFG_KEY_KEY) || ''
  };
};

export const saveSupabaseConfig = (url: string, key: string) => {
  localStorage.setItem(CFG_KEY_URL, url);
  localStorage.setItem(CFG_KEY_KEY, key);
};

export const clearSupabaseConfig = () => {
    localStorage.removeItem(CFG_KEY_URL);
    localStorage.removeItem(CFG_KEY_KEY);
};

let clientInstance: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient | null => {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;

  if (!clientInstance) {
    try {
        clientInstance = createClient(url, key);
    } catch (e) {
        console.error("Invalid Supabase Config", e);
        return null;
    }
  }
  return clientInstance;
};

// Reset client if config changes
export const resetSupabase = () => {
    clientInstance = null;
};