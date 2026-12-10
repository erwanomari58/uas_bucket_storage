export type AllowedFileType = 'PDF' | 'DOCX' | 'XLSX' | 'JPG';

export interface BucketRecord {
  id: string;
  bucket_name: string;
  description: string;
  created_at: string;
  folder_count: number;
  file_count: number;
  total_size: number;
}

export interface FolderRecord {
  id: string;
  bucket_id: string;
  folder_name: string;
  created_at: string;
  file_count: number;
}

export interface FileRecord {
  id: string;
  bucket_id: string;
  folder_id: string;
  file_name: string;
  file_path: string;
  file_type: AllowedFileType;
  mime_type: string;
  file_size: number;
  uploaded_at: string;
  bucket_name?: string;
  folder_name?: string;
}

export interface SupabaseCredentials {
  url: string;
  anonKey: string;
  storageBucket: string;
  source: 'env' | 'runtime' | 'none';
}

export interface UploadProgressItem {
  id: string;
  fileName: string;
  status: 'uploading' | 'done' | 'error';
  error?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
