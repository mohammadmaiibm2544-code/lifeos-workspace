import { supabaseClient, isSupabaseConfigured } from '../../config/supabase.js';
import { localStore, EventItem } from '../../db/localStore.js';

export class EventService {
  public static async logEvent(
    userId: string,
    module: EventItem['module'],
    type: string,
    description: string,
    metadata: Record<string, any> = {}
  ): Promise<EventItem> {
    const newEvent: EventItem = {
      id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      user_id: userId,
      module,
      type,
      description,
      metadata,
      timestamp: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabaseClient) {
      try {
        const { data, error } = await supabaseClient.from('events').insert([
          {
            user_id: userId,
            module,
            type,
            description,
            metadata,
          },
        ]).select().single();

        if (data && !error) {
          return data as EventItem;
        }
      } catch (err) {
        console.warn('[EventService] Supabase write failed, writing to localStore:', err);
      }
    }

    localStore.events.unshift(newEvent);
    return newEvent;
  }

  public static async getEvents(
    userId: string,
    options: { module?: string; limit?: number; since?: string } = {}
  ): Promise<EventItem[]> {
    const { module, limit = 50, since } = options;

    if (isSupabaseConfigured && supabaseClient) {
      try {
        let query = supabaseClient
          .from('events')
          .select('*')
          .eq('user_id', userId)
          .order('timestamp', { ascending: false })
          .limit(limit);

        if (module) query = query.eq('module', module);
        if (since) query = query.gte('timestamp', since);

        const { data, error } = await query;
        if (data && !error) return data as EventItem[];
      } catch (err) {
        console.warn('[EventService] Supabase query failed, falling back to localStore');
      }
    }

    let items = localStore.events.filter((e) => e.user_id === userId);
    if (module) items = items.filter((e) => e.module === module);
    if (since) items = items.filter((e) => new Date(e.timestamp) >= new Date(since));
    return items.slice(0, limit);
  }
}
