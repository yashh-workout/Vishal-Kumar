import { getSupabase } from './supabase';
import { exportData, importData } from './storage';

const SYNC_TABLE = 'user_sync';

export interface SyncStatus {
    loading: boolean;
    lastSync: number | null;
    error: string | null;
}

// Uploads current local storage dump to the user's row in Supabase
export const pushToCloud = async (): Promise<boolean> => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Cloud not configured");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not logged in");

    const localData = exportData(); // Get all local data as JSON string
    const jsonContent = JSON.parse(localData);

    const { error } = await supabase
        .from(SYNC_TABLE)
        .upsert({ 
            user_id: user.id, 
            data: jsonContent,
            updated_at: new Date().toISOString()
        });

    if (error) {
        console.error("Sync Upload Error:", error);
        throw error;
    }
    
    localStorage.setItem('beast_last_sync', Date.now().toString());
    return true;
};

// Downloads data from Supabase and overwrites/merges local storage
export const pullFromCloud = async (): Promise<boolean> => {
    const supabase = getSupabase();
    if (!supabase) throw new Error("Cloud not configured");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not logged in");

    const { data, error } = await supabase
        .from(SYNC_TABLE)
        .select('data')
        .eq('user_id', user.id)
        .single();

    if (error) {
        // PGRST116 means no rows returned (first time user), which is fine
        if (error.code === 'PGRST116') return false; 
        console.error("Sync Download Error:", error);
        throw error;
    }

    if (data && data.data) {
        // We import the data. 
        // Note: importData parses the JSON and sets localStorage items
        // This effectively syncs the state.
        const success = importData(JSON.stringify(data.data));
        if (success) {
            localStorage.setItem('beast_last_sync', Date.now().toString());
            return true;
        }
    }
    return false;
};