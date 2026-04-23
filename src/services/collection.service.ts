import type { UserGame, UserGameUpdate } from '../types/collection.types';
import { supabase } from '../api/supabase.client';

export interface ICollectionService {
  getUserCollection(userId: string): Promise<UserGame[]>;
  addGame(userId: string, gameId: string): Promise<UserGame>;
  updateGame(userGameId: string, updates: UserGameUpdate): Promise<void>;
  removeGame(userGameId: string): Promise<void>;
}

export const collectionService: ICollectionService = {
  async getUserCollection(userId) {
    const { data, error } = await supabase
      .from('user_games')
      .select('*, game:games(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async addGame(userId, gameId) {
    const { data, error } = await supabase
      .from('user_games')
      .insert({
        user_id: userId,
        game_id: gameId,
        owned: false,
        wishlist: false,
        play_count: 0,
      })
      .select('*, game:games(*)')
      .single();
    if (error) throw error;
    return data;
  },

  async updateGame(userGameId, updates) {
    const { error } = await supabase
      .from('user_games')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userGameId);
    if (error) throw error;
  },

  async removeGame(userGameId) {
    const { error } = await supabase
      .from('user_games')
      .delete()
      .eq('id', userGameId);
    if (error) throw error;
  },
};
