// Typed Supabase Storage upload, signed-URL, and delete helpers for product images, avatars, and expense receipts.
import { getSupabaseClient } from './client';

export const STORAGE_BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  AVATARS: 'avatars',
  EXPENSE_RECEIPTS: 'expense-receipts',
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export async function uploadStorageFile(
  bucket: StorageBucket,
  path: string,
  file: File,
  options: { upsert?: boolean } = {}
): Promise<{ path: string; publicUrl?: string }> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: options.upsert ?? true,
    contentType: file.type,
  });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  if (bucket === STORAGE_BUCKETS.EXPENSE_RECEIPTS) {
    return { path: data.path };
  }

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return { path: data.path, publicUrl: urlData.publicUrl };
}

export async function getSignedStorageUrl(
  bucket: StorageBucket,
  path: string,
  expiresInSeconds = 3600
): Promise<string> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to generate signed URL: ${error?.message ?? 'unknown error'}`);
  }

  return data.signedUrl;
}

export async function deleteStorageFile(bucket: StorageBucket, path: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) {
    throw new Error(`Failed to delete file: ${error.message}`);
  }
}
