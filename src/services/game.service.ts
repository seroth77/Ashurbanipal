import type { Game, BggSearchResult } from '../types/game.types';
import { supabase } from '../api/supabase.client';
import { fetchBggGameDetail } from '../api/bgg.api';

export interface IGameService {
  search(query: string): Promise<BggSearchResult[]>;
  getOrFetch(bggId: number): Promise<Game>;
  getById(id: string): Promise<Game | null>;
}

export const gameService: IGameService = {
  async search(query) {
    const { data, error } = await supabase
      .from('games')
      .select('bgg_id, title, year')
      .textSearch('title', query, { type: 'websearch', config: 'english' })
      .eq('is_expansion', false)
      .order('rank', { ascending: true, nullsFirst: false })
      .limit(20);

    if (error) throw error;
    return (data ?? []) as BggSearchResult[];
  },

  async getOrFetch(bggId) {
    const { data: existing } = await supabase
      .from('games')
      .select('*')
      .eq('bgg_id', bggId)
      .maybeSingle();

    if (existing) {
      // Enrich with full BGG detail if we only have CSV data (no thumbnail)
      if (!existing.thumbnail) {
        try {
          const detail = await fetchBggGameDetail(bggId);
          const { data: enriched } = await supabase
            .from('games')
            .update({ ...detail, cached_at: new Date().toISOString() })
            .eq('bgg_id', bggId)
            .select()
            .single();
          if (enriched) return enriched;
        } catch {
          // BGG API unavailable — return what we have from CSV
        }
      }
      return existing;
    }

    // Game not in DB at all — try BGG API first, fall back gracefully
    try {
      const detail = await fetchBggGameDetail(bggId);
      const { data, error } = await supabase
        .from('games')
        .insert({ ...detail, cached_at: new Date().toISOString() })
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch {
      throw new Error(`Game ${bggId} not found in local database and BGG API is unavailable.`);
    }
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};
