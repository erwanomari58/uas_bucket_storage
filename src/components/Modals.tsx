import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Folder,
  Loader2,
  X,
} from 'lucide-react';
import {
  formatBytes,
  formatDateTime,
  isSafeHttpUrl,
} from '../lib/constants';
import { getFilePreviewUrl } from '../services/storageService';
import type {
  BucketRecord,
  FileRecord,
  FolderRecord,
} from '../types/storage';
import { FileTypeIcon } from './FileTypeIcon';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

function ModalShell({
  title,
  onClose,
  children,
  maxWidth = 'max-w-md',
}: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden`}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 truncate pr-4">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Tutup dialog"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* 1. Create Bucket Modal */
export function CreateBucketModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (name: string, description: string) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(name, description);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat bucket.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalShell title="Buat Bucket Baru" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="bucket-name-input"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Nama Bucket
          </label>
          <input
            id="bucket-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="contoh: bucket-keuangan"
            autoFocus
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none font-mono"
          />
          <p className="text-xs text-slate-500 mt-1">
            Gunakan huruf kecil, angka, dan tanda hubung (-) tanpa spasi.
          </p>
        </div>

        <div>
          <label
            htmlFor="bucket-desc-input"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Deskripsi Fungsi
          </label>
          <input
            id="bucket-desc-input"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="contoh: Penyimpanan dokumen keuangan prodi"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isSubmitting && <Loader2 size={13} className="animate-spin" />}
            <span>Simpan Bucket</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 2. Delete Bucket Confirmation Modal */
export function DeleteBucketModal({
  bucket,
  onClose,
  onConfirm,
}: {
  bucket: BucketRecord;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setError(null);
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus bucket.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ModalShell title="Konfirmasi Hapus Bucket" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-lg bg-red-50 border border-red-200">
          <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs text-red-900 leading-relaxed">
            <p className="font-semibold">
              Bucket &ldquo;{bucket.bucket_name}&rdquo; akan dihapus permanen.
            </p>
            <p className="mt-1">
              Tindakan ini akan menghapus{' '}
              <span className="font-mono font-semibold">
                {bucket.folder_count} folder
              </span>{' '}
              dan{' '}
              <span className="font-mono font-semibold">
                {bucket.file_count} file
              </span>{' '}
              di dalamnya dari PostgreSQL dan Supabase Storage.
            </p>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isDeleting && <Loader2 size={13} className="animate-spin" />}
            <span>Hapus Permanen</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 3. Create / Rename Folder Modal */
export function FolderModal({
  mode,
  initialName = '',
  bucketName,
  onClose,
  onSubmit,
}: {
  mode: 'create' | 'rename';
  initialName?: string;
  bucketName?: string;
  onClose: () => void;
  onSubmit: (folderName: string) => Promise<void>;
}) {
  const [name, setName] = useState(initialName);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(name);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menyimpan nama folder.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalShell
      title={mode === 'create' ? 'Buat Folder Baru' : 'Ganti Nama Folder'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {bucketName && mode === 'create' && (
          <p className="text-xs text-slate-500">
            Lokasi bucket:{' '}
            <span className="font-mono font-semibold text-slate-800">
              {bucketName}
            </span>
          </p>
        )}

        <div>
          <label
            htmlFor="folder-name-input"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Nama Folder
          </label>
          <input
            id="folder-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="contoh: Data_Mahasiswa"
            autoFocus
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-slate-500 mt-1">
            Spasi akan otomatis disesuaikan dengan garis bawah (_).
          </p>
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isSubmitting && <Loader2 size={13} className="animate-spin" />}
            <span>{mode === 'create' ? 'Buat Folder' : 'Simpan Perubahan'}</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 4. Delete Folder Confirmation Modal */
export function DeleteFolderModal({
  folder,
  onClose,
  onConfirm,
}: {
  folder: FolderRecord;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setError(null);
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus folder.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ModalShell title="Konfirmasi Hapus Folder" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-lg bg-red-50 border border-red-200">
          <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs text-red-900 leading-relaxed">
            <p className="font-semibold">
              Hapus folder &ldquo;{folder.folder_name}&rdquo;?
            </p>
            <p className="mt-1">
              Seluruh{' '}
              <span className="font-mono font-semibold">
                {folder.file_count} file
              </span>{' '}
              di dalam folder ini juga akan ikut terhapus permanen.
            </p>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isDeleting && <Loader2 size={13} className="animate-spin" />}
            <span>Hapus Folder</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 5. Rename File Modal */
export function RenameFileModal({
  file,
  onClose,
  onSubmit,
}: {
  file: FileRecord;
  onClose: () => void;
  onSubmit: (newName: string) => Promise<void>;
}) {
  const [name, setName] = useState(file.file_name);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(name);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal mengganti nama file.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalShell title="Ganti Nama Dokumen" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="rename-file-input"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Nama File Baru
          </label>
          <input
            id="rename-file-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
          <p className="text-xs text-slate-500 mt-1">
            Ekstensi asli ({file.file_type}) akan dipertahankan otomatis.
          </p>
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isSubmitting && <Loader2 size={13} className="animate-spin" />}
            <span>Simpan Nama</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 6. Move File Modal (Drive-style Move to Bucket/Folder) */
export function MoveFileModal({
  file,
  buckets,
  folders,
  onClose,
  onSubmit,
}: {
  file: FileRecord;
  buckets: BucketRecord[];
  folders: FolderRecord[];
  onClose: () => void;
  onSubmit: (targetBucketId: string, targetFolderId: string) => Promise<void>;
}) {
  const [targetBucketId, setTargetBucketId] = useState(file.bucket_id);
  const availableFolders = folders.filter(
    (f) => f.bucket_id === targetBucketId
  );
  const [targetFolderId, setTargetFolderId] = useState(file.folder_id);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const firstInBucket = folders.find((f) => f.bucket_id === targetBucketId);
    if (!availableFolders.some((f) => f.id === targetFolderId)) {
      setTargetFolderId(firstInBucket?.id ?? '');
    }
  }, [targetBucketId, folders, availableFolders, targetFolderId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!targetFolderId) {
      setError('Bucket tujuan belum memiliki folder.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(targetBucketId, targetFolderId);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memindahkan dokumen.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalShell title="Pindahkan Dokumen" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <FileTypeIcon type={file.file_type} size="sm" />
          <span className="text-xs font-semibold text-slate-900 truncate">
            {file.file_name}
          </span>
        </div>

        <div>
          <label
            htmlFor="move-bucket-select"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Bucket Tujuan
          </label>
          <select
            id="move-bucket-select"
            value={targetBucketId}
            onChange={(e) => setTargetBucketId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-blue-500 focus:outline-none"
          >
            {buckets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.bucket_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="move-folder-select"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            Folder Tujuan
          </label>
          <select
            id="move-folder-select"
            value={targetFolderId}
            onChange={(e) => setTargetFolderId(e.target.value)}
            disabled={availableFolders.length === 0}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
          >
            {availableFolders.length === 0 ? (
              <option value="">Tidak ada folder di bucket ini</option>
            ) : (
              availableFolders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.folder_name}
                </option>
              ))
            )}
          </select>
        </div>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !targetFolderId}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isSubmitting && <Loader2 size={13} className="animate-spin" />}
            <span>Pindahkan</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 7. Delete File Confirmation Modal */
export function DeleteFileModal({
  file,
  onClose,
  onConfirm,
}: {
  file: FileRecord;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setError(null);
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus file.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ModalShell title="Konfirmasi Hapus File" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-slate-700 leading-relaxed">
          Anda yakin ingin menghapus dokumen{' '}
          <span className="font-semibold text-slate-900">{file.file_name}</span>{' '}
          secara permanen dari Supabase Storage dan database?
        </p>

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-60 flex items-center gap-1.5"
          >
            {isDeleting && <Loader2 size={13} className="animate-spin" />}
            <span>Hapus Permanen</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 8. Target Folder Picker Modal when uploading from bucket root */
export function SelectUploadFolderModal({
  bucketName,
  folders,
  pendingFilesCount,
  onClose,
  onSelectFolder,
  onCreateFolderInstead,
}: {
  bucketName: string;
  folders: FolderRecord[];
  pendingFilesCount: number;
  onClose: () => void;
  onSelectFolder: (folderId: string) => void;
  onCreateFolderInstead: () => void;
}) {
  return (
    <ModalShell title="Pilih Folder Tujuan Unggah" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-slate-600 leading-relaxed">
          {pendingFilesCount > 0
            ? `Pilih folder di dalam ${bucketName} untuk menyimpan ${pendingFilesCount} file yang dipilih:`
            : `Pilih folder di dalam ${bucketName} sebelum mengunggah file:`}
        </p>

        {folders.length === 0 ? (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-3">
            <p className="text-xs text-slate-600">
              Bucket ini belum memiliki folder. Buat folder terlebih dahulu.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onCreateFolderInstead();
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Buat Folder Baru
            </button>
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="w-full px-3.5 py-2.5 text-left hover:bg-blue-50 flex items-center justify-between gap-3 transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Folder size={16} className="text-slate-500 shrink-0" />
                  <span className="text-sm font-medium text-slate-900 truncate">
                    {folder.folder_name}
                  </span>
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                  {folder.file_count} file
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

/* 9. File Preview Modal */
export function FilePreviewModal({
  file,
  onClose,
  onDownload,
}: {
  file: FileRecord;
  onClose: () => void;
  onDownload: (file: FileRecord) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    setImgFailed(false);

    getFilePreviewUrl(file.file_path)
      .then((url) => {
        if (!active) return;
        if (isSafeHttpUrl(url)) {
          setPreviewUrl(url);
        } else {
          setError('Tautan pratinjau tidak valid.');
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Gagal memuat pratinjau file.'
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [file.file_path]);

  return (
    <ModalShell
      title={file.file_name}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Clean unboxed metadata strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
            <span>{file.file_type}</span>
            <span aria-hidden="true">·</span>
            <span>{formatBytes(file.file_size)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTime(file.uploaded_at)}</span>
          </div>

          <div className="flex items-center gap-2">
            {previewUrl && isSafeHttpUrl(previewUrl) && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                <ExternalLink size={13} />
                <span>Buka Tab Baru</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => onDownload(file)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              <Download size={13} />
              <span>Unduh</span>
            </button>
          </div>
        </div>

        {/* Preview canvas */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 min-h-[320px] flex items-center justify-center overflow-hidden">
          {isLoading ? (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 size={16} className="animate-spin text-blue-600" />
              <span>Memuat pratinjau dokumen...</span>
            </div>
          ) : error ? (
            <p className="text-xs text-red-600 px-4 text-center">{error}</p>
          ) : file.file_type === 'JPG' && previewUrl && !imgFailed ? (
            <img
              src={previewUrl}
              alt={file.file_name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="max-h-[60vh] w-auto object-contain"
            />
          ) : file.file_type === 'PDF' && previewUrl ? (
            <iframe
              src={previewUrl}
              title={file.file_name}
              className="w-full h-[60vh] border-0 bg-white"
            />
          ) : (
            <div className="p-8 text-center max-w-sm space-y-3">
              <div className="flex justify-center">
                <FileTypeIcon type={file.file_type} size="lg" />
              </div>
              <p className="text-sm font-semibold text-slate-900">
                Pratinjau langsung tidak tersedia untuk format {file.file_type}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Klik tombol Unduh di kanan atas untuk membuka dokumen{' '}
                {file.file_name} di aplikasi Office atau spreadsheet Anda.
              </p>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
