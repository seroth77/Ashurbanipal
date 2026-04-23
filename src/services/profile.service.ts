import type { Profile } from '../types/user.types';
import { supabase } from '../api/supabase.client';

export interface IProfileService {
  getProfile(userId: string): Promise<Profile | null>;
  getProfileByDisplayName(displayName: string): Promise<Profile | null>;
  updateProfile(userId: string, updates: Partial<Pick<Profile, 'display_name' | 'avatar_url'>>): Promise<void>;
  ensureProfile(userId: string, email: string): Promise<Profile>;
}

export const profileService: IProfileService = {
  async getProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  async getProfileByDisplayName(displayName) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('display_name', displayName)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async updateProfile(userId, updates) {
    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);
    if (error) throw error;
  },

  async ensureProfile(userId, email) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: userId, email }, { onConflict: 'id', ignoreDuplicates: true })
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
