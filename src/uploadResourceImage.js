import { supabase } from './supabaseClient';

const bucketName = 'resource-images';
const imageTypes = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function createResourceImagePath(file, resourceId) {
  if (!file || !imageTypes[file.type]) {
    throw new Error('Choose a supported image before submitting the form.');
  }
  if (resourceId === null || resourceId === undefined || resourceId === '') {
    throw new Error('A resource ID is required before creating its image path.');
  }

  return `${resourceId}/${crypto.randomUUID()}.${imageTypes[file.type]}`;
}

export async function uploadResourceImage(file, filePath) {
  if (!file || !imageTypes[file.type]) {
    throw new Error('Choose a supported image before submitting the form.');
  }
  if (typeof filePath !== 'string' || filePath.trim() === '') {
    throw new Error('An image path is required before uploading the image.');
  }
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    );
  }

  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data: publicUrlData } = supabase.storage
    .from(bucketName)
    .getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl: publicUrlData.publicUrl,
  };
}
