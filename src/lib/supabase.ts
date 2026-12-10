import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SupabaseCredentials } from '../types/storage';
import { DEFAULT_STORAGE_BUCKET } from './constants';

let runtimeOverride: {
  url: string;
  anonKey: string;
  storageBucket: string;
} | null = null;

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

export function isValidSupabaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))
    );
  } catch {
    return false;
  }
}

export function getSupabaseCredentials(): SupabaseCredentials {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const envKey =
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
  const envBucket =
    (import.meta.env.VITE_SUPABASE_STORAGE_BUCKET as string | undefined)?.trim() ||
    DEFAULT_STORAGE_BUCKET;

  if (runtimeOverride && isValidSupabaseUrl(runtimeOverride.url) && runtimeOverride.anonKey) {
    return {
      url: runtimeOverride.url,
      anonKey: runtimeOverride.anonKey,
      storageBucket: runtimeOverride.storageBucket || DEFAULT_STORAGE_BUCKET,
      source: 'runtime',
    };
  }

  if (envUrl && envKey && isValidSupabaseUrl(envUrl)) {
    return {
      url: envUrl,
      anonKey: envKey,
      storageBucket: envBucket,
      source: 'env',
    };
  }

  return {
    url: '',
    anonKey: '',
    storageBucket: envBucket,
    source: 'none',
  };
}

export function setRuntimeSupabaseCredentials(
  url: string,
  anonKey: string,
  storageBucket = DEFAULT_STORAGE_BUCKET
): void {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();
  const cleanBucket = storageBucket.trim() || DEFAULT_STORAGE_BUCKET;

  if (!isValidSupabaseUrl(cleanUrl) || !cleanKey) {
    throw new Error('URL Supabase atau Anon Key tidak valid.');
  }

  runtimeOverride = {
    url: cleanUrl,
    anonKey: cleanKey,
    storageBucket: cleanBucket,
  };
  cachedClient = null;
  cachedSignature = '';
}

export function clearRuntimeSupabaseCredentials(): void {
  runtimeOverride = null;
  cachedClient = null;
  cachedSignature = '';
}

export function getSupabaseClient(): SupabaseClient {
  const creds = getSupabaseCredentials();
  if (creds.source === 'none') {
    throw new Error(
      'Koneksi Supabase belum dikonfigurasi. Lengkapi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY atau hubungkan melalui Panduan Setup.'
    );
  }

  const signature = `${creds.url}|${creds.anonKey}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = createClient(creds.url, creds.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    cachedSignature = signature;
  }
  return cachedClient;
}
