import type { AllowedFileType } from '../types/storage';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_FILE_SIZE_LABEL = '10 MB';
export const DEFAULT_STORAGE_BUCKET = 'academic-storage';

export const ALLOWED_EXTENSIONS_MAP: Record<
  string,
  { type: AllowedFileType; mime: string }
> = {
  '.pdf': { type: 'PDF', mime: 'application/pdf' },
  '.docx': {
    type: 'DOCX',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  '.xlsx': {
    type: 'XLSX',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  '.jpg': { type: 'JPG', mime: 'image/jpeg' },
  '.jpeg': { type: 'JPG', mime: 'image/jpeg' },
};

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/pjpeg',
]);

export interface MandatoryBucketSeed {
  bucket_name: string;
  description: string;
  folders: string[];
}

export const MANDATORY_BUCKETS: MandatoryBucketSeed[] = [
  {
    bucket_name: 'bucket-akademik',
    description: 'Penyimpanan data mahasiswa',
    folders: [
      'Data_Mahasiswa',
      'Data_Nilai',
      'Kartu_Rencana_Studi',
      'Transkrip_Nilai',
    ],
  },
  {
    bucket_name: 'bucket-dosen',
    description: 'Penyimpanan data dosen',
    folders: ['Data_Dosen', 'RPS', 'Materi_Pengajaran'],
  },
  {
    bucket_name: 'bucket-materi',
    description: 'Penyimpanan materi perkuliahan',
    folders: ['Materi_Kuliah', 'Modul_Pembelajaran', 'Presentasi'],
  },
  {
    bucket_name: 'bucket-administrasi',
    description: 'Penyimpanan dokumen administrasi',
    folders: ['Surat_Masuk', 'Surat_Keluar', 'Dokumen_Administrasi'],
  },
  {
    bucket_name: 'bucket-arsip',
    description: 'Penyimpanan arsip akademik',
    folders: ['Arsip_Akademik', 'Arsip_Kelulusan', 'Arsip_Tahun_Ajaran'],
  },
];

export function validateBucketName(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return { valid: false, normalized, error: 'Nama bucket wajib diisi.' };
  }
  if (normalized.length < 3 || normalized.length > 63) {
    return {
      valid: false,
      normalized,
      error: 'Nama bucket harus antara 3 hingga 63 karakter.',
    };
  }
  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error:
        'Gunakan huruf kecil, angka, dan tanda hubung (-) tanpa spasi atau simbol lain.',
    };
  }
  if (normalized.includes('--')) {
    return {
      valid: false,
      normalized,
      error: 'Nama bucket tidak boleh mengandung dua tanda hubung berurutan.',
    };
  }
  return { valid: true, normalized };
}

export function validateFolderName(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = raw.trim().replace(/\s+/g, '_');
  if (!normalized) {
    return { valid: false, normalized, error: 'Nama folder wajib diisi.' };
  }
  if (normalized.length > 80) {
    return {
      valid: false,
      normalized,
      error: 'Nama folder maksimal 80 karakter.',
    };
  }
  if (/[\\/:*?"<>|]/.test(normalized) || normalized.includes('..')) {
    return {
      valid: false,
      normalized,
      error: 'Nama folder mengandung karakter terlarang (/ \\ : * ? " < > |).',
    };
  }
  return { valid: true, normalized };
}

export function sanitizeFileName(raw: string): string {
  const base = raw.split(/[/\\]/).pop() ?? 'dokumen';
  return base.replace(/[^\w.\-()\s]/g, '_').trim() || 'dokumen';
}

export function validateUploadFile(file: File): {
  valid: boolean;
  fileType?: AllowedFileType;
  mimeType?: string;
  safeName?: string;
  error?: string;
} {
  if (!file || file.size === 0) {
    return { valid: false, error: 'File kosong dan tidak dapat diunggah.' };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Ukuran file "${file.name}" melebihi batas maksimal ${MAX_FILE_SIZE_LABEL}.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const dotIndex = lowerName.lastIndexOf('.');
  const ext = dotIndex >= 0 ? lowerName.slice(dotIndex) : '';
  const match = ALLOWED_EXTENSIONS_MAP[ext];

  if (!match) {
    return {
      valid: false,
      error: `Format "${file.name}" tidak didukung. Hanya PDF, DOCX, XLSX, atau JPG yang diizinkan.`,
    };
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: `Tipe MIME "${file.type}" tidak sesuai dengan format dokumen yang diizinkan.`,
    };
  }

  return {
    valid: true,
    fileType: match.type,
    mimeType: match.mime,
    safeName: sanitizeFileName(file.name),
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, exp);
  return `${val < 10 && exp > 0 ? val.toFixed(1) : Math.round(val)} ${units[exp]}`;
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
