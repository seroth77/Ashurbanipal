import { useState, useEffect, useCallback } from 'react';
import type { Profile } from '../types/user.types';
import { profileService } from '../services/profile.service';
import { uploadAvatar } from '../services/avatar.service';

interface ProfileState {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  updateProfile: (updates: Partial<Pick<Profile, 'display_name' | 'avatar_url'>>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
}

export function useProfile(userId: string | null): ProfileState {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!userId) { setProfile(null); setLoading(false); return; }
    setLoading(true);
    try {
      const data = await profileService.getProfile(userId);
      setProfile(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const updateProfile = async (updates: Partial<Pick<Profile, 'display_name' | 'avatar_url'>>) => {
    if (!userId) return;
    await profileService.updateProfile(userId, updates);
    setProfile((prev) => prev ? { ...prev, ...updates } : null);
  };

  const uploadAvatarFile = async (file: File) => {
    if (!userId) return;
    const url = await uploadAvatar(userId, file);
    await updateProfile({ avatar_url: url });
  };

  return { profile, loading, error, updateProfile, uploadAvatar: uploadAvatarFile };
}
