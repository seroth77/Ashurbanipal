import { supabase } from '../api/supabase.client';
import type { PlaySession, PlaySessionInsert, PlaySessionUpdate } from '../types/plays.types';

export interface IPlaySessionService {
  getSessions(userId: string): Promise<PlaySession[]>;
  addSession(userId: string, data: PlaySessionInsert): Promise<PlaySession>;
  updateSession(id: string, updates: PlaySessionUpdate): Promise<void>;
  removeSession(id: string): Promise<void>;
}

export const playSessionService: IPlaySessionService = {
  async getSessions(userId) {
    const { data, error } = await supabase
      .from('play_sessions')
      .select('*, game:games(*)')
      .eq('user_id', userId)
      .order('date_played', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as PlaySession[];
  },

  async addSession(userId, data) {
    const { data: row, error } = await supabase
      .from('play_sessions')
      .insert({ ...data, user_id: userId })
      .select('*, game:games(*)')
      .single();
    if (error) throw error;
    return row as PlaySession;
  },

  async updateSession(id, updates) {
    const { error } = await supabase
      .from('play_sessions')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
  },

  async removeSession(id) {
    const { error } = await supabase
      .from('play_sessions')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
};
