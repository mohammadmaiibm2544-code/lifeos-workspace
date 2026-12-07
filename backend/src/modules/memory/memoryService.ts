import { supabaseClient, isSupabaseConfigured } from '../../config/supabase.js';
import { localStore, MemoryItem } from '../../db/localStore.js';

export class MemoryService {
  public static async getMemories(userId: string, category?: string): Promise<MemoryItem[]> {
    if (isSupabaseConfigured && supabaseClient) {
      try {
        let query = supabaseClient.from('memory').select('*').eq('user_id', userId);
        if (category) query = query.eq('category', category);
        const { data, error } = await query;
        if (data && !error) return data as MemoryItem[];
      } catch (err) {
        console.warn('[MemoryService] Supabase read failed, reading from localStore');
      }
    }

    let items = localStore.memory.filter((m) => m.user_id === userId);
    if (category) items = items.filter((m) => m.category === category);
    return items;
  }

  public static async setMemory(
    userId: string,
    key: string,
    value: string,
    category: MemoryItem['category'] = 'preference',
    confidence = 0.95
  ): Promise<MemoryItem> {
    const now = new Date().toISOString();

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('memory')
          .upsert({ user_id: userId, key, value, category, confidence, updated_at: now }, { onConflict: 'user_id,key' })
          .select()
          .single();
        if (data && !error) return data as MemoryItem;
      } catch (err) {
        console.warn('[MemoryService] Supabase upsert failed, updating localStore');
      }
    }

    const idx = localStore.memory.findIndex((m) => m.user_id === userId && m.key === key);
    const item: MemoryItem = {
      id: idx >= 0 ? localStore.memory[idx].id : `mem-${Date.now()}`,
      user_id: userId,
      key,
      value,
      category,
      confidence,
      updated_at: now,
    };

    if (idx >= 0) {
      localStore.memory[idx] = item;
    } else {
      localStore.memory.push(item);
    }

    return item;
  }
}
