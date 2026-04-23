import { supabase } from '../api/supabase.client';

const AVATAR_SIZE = 256;
const AVATAR_QUALITY = 0.85;

function resizeImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = AVATAR_SIZE;
      canvas.height = AVATAR_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('Canvas unavailable')); return; }

      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;
      ctx.drawImage(img, sx, sy, min, min, 0, 0, AVATAR_SIZE, AVATAR_SIZE);

      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Image conversion failed'))),
        'image/jpeg',
        AVATAR_QUALITY,
      );
    };

    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not load image')); };
    img.src = url;
  });
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const blob = await resizeImage(file);
  const path = `${userId}.jpg`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
  if (error) {
    console.error('[avatar] upload error:', error);
    if (error.message.includes('Bucket not found')) {
      throw new Error('Storage bucket "avatars" does not exist. Create it in Supabase Dashboard → Storage.');
    }
    if (error.message.includes('not authorized') || error.message.includes('policy') || error.message.includes('security')) {
      throw new Error('Upload not allowed — missing storage policy. Run the INSERT/UPDATE policies on the avatars bucket.');
    }
    if (error.message.includes('exceeded') || error.message.includes('too large')) {
      throw new Error('File is too large. Please choose a smaller image.');
    }
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return `${data.publicUrl}?t=${Date.now()}`;
}
