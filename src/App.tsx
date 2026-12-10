import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Cloud,
  Database,
  FolderPlus,
  HardDrive,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FileBrowser } from './components/FileBrowser';
import { FolderSection } from './components/FolderSection';
import {
  CreateBucketModal,
  DeleteBucketModal,
  DeleteFileModal,
  DeleteFolderModal,
  FilePreviewModal,
  FolderModal,
  MoveFileModal,
  RenameFileModal,
  SelectUploadFolderModal,
} from './components/Modals';
import { SetupGuideModal } from './components/SetupGuideModal';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { TopBar } from './components/TopBar';
import { formatBytes } from './lib/constants';
import { getSupabaseCredentials } from './lib/supabase';
import {
  createBucket,
  createFolder,
  deleteBucket,
  deleteFile,
  deleteFolder,
  downloadFileToDevice,
  fetchFiles,
  fetchWorkspaceOverview,
  initializeMandatoryBucketsAndFolders,
  moveFile,
  renameFile,
  renameFolder,
  seedUasSampleFiles,
  uploadFile,
  verifySupabaseConnection,
} from './services/storageService';
import type {
  BucketRecord,
  FileRecord,
  FolderRecord,
  ToastMessage,
  UploadProgressItem,
} from './types/storage';

export default function App() {
  const [buckets, setBuckets] = useState<BucketRecord[]>([]);
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);

  const [selectedBucketId, setSelectedBucketId] = useState<string | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchAllBuckets, setSearchAllBuckets] = useState(true);

  const [connectionState, setConnectionState] = useState<{
    checked: boolean;
    connected: boolean;
    tablesReady: boolean;
    storageReady: boolean;
    message: string;
  }>({
    checked: false,
    connected: false,
    tablesReady: false,
    storageReady: false,
    message: '',
  });

  const [isLoadingOverview, setIsLoadingOverview] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isSeedingBuckets, setIsSeedingBuckets] = useState(false);
  const [isSeedingFiles, setIsSeedingFiles] = useState(false);

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadProgressItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modal states
  const [showCreateBucket, setShowCreateBucket] = useState(false);
  const [bucketToDelete, setBucketToDelete] = useState<BucketRecord | null>(null);
  const [folderModalState, setFolderModalState] = useState<{
    mode: 'create' | 'rename';
    folder?: FolderRecord;
  } | null>(null);
  const [folderToDelete, setFolderToDelete] = useState<FolderRecord | null>(null);
  const [fileToPreview, setFileToPreview] = useState<FileRecord | null>(null);
  const [fileToRename, setFileToRename] = useState<FileRecord | null>(null);
  const [fileToMove, setFileToMove] = useState<FileRecord | null>(null);
  const [fileToDelete, setFileToDelete] = useState<FileRecord | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  const [pendingUploadFiles, setPendingUploadFiles] = useState<File[]>([]);
  const [showFolderPickerModal, setShowFolderPickerModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev, { id, type, title, description }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const selectedBucket = useMemo(
    () => buckets.find((b) => b.id === selectedBucketId) ?? null,
    [buckets, selectedBucketId]
  );

  const bucketFolders = useMemo(
    () => folders.filter((f) => f.bucket_id === selectedBucketId),
    [folders, selectedBucketId]
  );

  const selectedFolder = useMemo(
    () => bucketFolders.find((f) => f.id === selectedFolderId) ?? null,
    [bucketFolders, selectedFolderId]
  );

  const refreshOverview = useCallback(async () => {
    setIsLoadingOverview(true);
    try {
      const { buckets: nextBuckets, folders: nextFolders } =
        await fetchWorkspaceOverview();
      setBuckets(nextBuckets);
      setFolders(nextFolders);

      setSelectedBucketId((prev) => {
        if (prev && nextBuckets.some((b) => b.id === prev)) return prev;
        return nextBuckets[0]?.id ?? null;
      });
    } catch (err) {
      pushToast(
        'error',
        'Gagal memuat daftar bucket',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsLoadingOverview(false);
    }
  }, [pushToast]);

  const refreshFiles = useCallback(async () => {
    if (!connectionState.tablesReady) {
      setFiles([]);
      return;
    }
    const trimmed = debouncedSearch.trim();
    if (!trimmed && !selectedBucketId) {
      setFiles([]);
      return;
    }

    setIsLoadingFiles(true);
    try {
      const list = await fetchFiles({
        bucketId: selectedBucketId ?? undefined,
        folderId: selectedFolderId ?? undefined,
        searchQuery: trimmed || undefined,
        searchAllBuckets,
      });
      setFiles(list);
    } catch (err) {
      pushToast(
        'error',
        'Gagal memuat dokumen',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsLoadingFiles(false);
    }
  }, [
    connectionState.tablesReady,
    debouncedSearch,
    searchAllBuckets,
    selectedBucketId,
    selectedFolderId,
    pushToast,
  ]);

  const checkAndLoad = useCallback(async () => {
    const creds = getSupabaseCredentials();
    if (creds.source === 'none') {
      setConnectionState({
        checked: true,
        connected: false,
        tablesReady: false,
        storageReady: false,
        message: 'Variabel lingkungan Supabase belum dikonfigurasi.',
      });
      setBuckets([]);
      setFolders([]);
      setFiles([]);
      return;
    }

    const status = await verifySupabaseConnection();
    setConnectionState({ checked: true, ...status });
    if (status.connected && status.tablesReady) {
      await refreshOverview();
    }
  }, [refreshOverview]);

  useEffect(() => {
    checkAndLoad();
  }, [checkAndLoad]);

  useEffect(() => {
    refreshFiles();
  }, [refreshFiles]);

  // Keep selectedFolderId valid if bucket changes
  useEffect(() => {
    if (
      selectedFolderId &&
      !folders.some(
        (f) => f.id === selectedFolderId && f.bucket_id === selectedBucketId
      )
    ) {
      setSelectedFolderId(null);
    }
  }, [folders, selectedBucketId, selectedFolderId]);

  const isDatabaseReady =
    connectionState.connected && connectionState.tablesReady;

  const uploadBatchToFolder = useCallback(
    async (targetBucketId: string, targetFolderId: string, fileList: File[]) => {
      if (fileList.length === 0) return;

      const items: UploadProgressItem[] = fileList.map((file) => ({
        id: crypto.randomUUID(),
        fileName: file.name,
        status: 'uploading',
      }));
      setUploadQueue((prev) => [...items, ...prev]);

      let successCount = 0;
      for (let i = 0; i < fileList.length; i += 1) {
        const file = fileList[i];
        const queueId = items[i].id;
        try {
          await uploadFile(targetBucketId, targetFolderId, file);
          successCount += 1;
          setUploadQueue((prev) =>
            prev.map((q) => (q.id === queueId ? { ...q, status: 'done' } : q))
          );
        } catch (err) {
          const msg =
            err instanceof Error ? err.message : 'Gagal mengunggah file.';
          setUploadQueue((prev) =>
            prev.map((q) =>
              q.id === queueId ? { ...q, status: 'error', error: msg } : q
            )
          );
          pushToast('error', `Gagal mengunggah ${file.name}`, msg);
        }
      }

      if (successCount > 0) {
        pushToast(
          'success',
          `${successCount} file berhasil diunggah`,
          'Metadata dan file telah tersimpan di Supabase.'
        );
        await Promise.all([refreshOverview(), refreshFiles()]);
      }

      setTimeout(() => {
        const finishedIds = new Set(items.map((x) => x.id));
        setUploadQueue((prev) => prev.filter((q) => !finishedIds.has(q.id)));
      }, 4500);
    },
    [pushToast, refreshFiles, refreshOverview]
  );

  const handleFilesSelectedOrDropped = (incoming: FileList | File[]) => {
    const fileArr = Array.from(incoming);
    if (fileArr.length === 0) return;
    if (!selectedBucketId) {
      pushToast('info', 'Pilih bucket terlebih dahulu sebelum mengunggah file.');
      return;
    }
    if (!selectedFolderId) {
      setPendingUploadFiles(fileArr);
      setShowFolderPickerModal(true);
      return;
    }
    uploadBatchToFolder(selectedBucketId, selectedFolderId, fileArr);
  };

  const handleTriggerUploadClick = () => {
    if (!selectedBucketId) return;
    if (!selectedFolderId) {
      setPendingUploadFiles([]);
      setShowFolderPickerModal(true);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleCreateBucket = async (name: string, description: string) => {
    const created = await createBucket(name, description);
    pushToast('success', `Bucket "${created.bucket_name}" dibuat`);
    await refreshOverview();
    setSelectedBucketId(created.id);
    setSelectedFolderId(null);
  };

  const handleDeleteBucket = async () => {
    if (!bucketToDelete) return;
    const deletedName = bucketToDelete.bucket_name;
    const wasSelected = selectedBucketId === bucketToDelete.id;
    await deleteBucket(bucketToDelete.id);
    pushToast('success', `Bucket "${deletedName}" dihapus permanen`);
    if (wasSelected) {
      setSelectedBucketId(null);
      setSelectedFolderId(null);
    }
    await refreshOverview();
    await refreshFiles();
  };

  const handleCreateOrRenameFolder = async (folderName: string) => {
    if (!folderModalState) return;
    if (folderModalState.mode === 'create') {
      if (!selectedBucketId) return;
      const created = await createFolder(selectedBucketId, folderName);
      pushToast('success', `Folder "${created.folder_name}" dibuat`);
      await refreshOverview();
      setSelectedFolderId(created.id);
    } else if (folderModalState.folder) {
      await renameFolder(folderModalState.folder.id, folderName);
      pushToast('success', 'Nama folder berhasil diperbarui');
      await Promise.all([refreshOverview(), refreshFiles()]);
    }
  };

  const handleDeleteFolder = async () => {
    if (!folderToDelete) return;
    const deletedName = folderToDelete.folder_name;
    const wasSelected = selectedFolderId === folderToDelete.id;
    await deleteFolder(folderToDelete.id);
    pushToast('success', `Folder "${deletedName}" dihapus`);
    if (wasSelected) {
      setSelectedFolderId(null);
    }
    await Promise.all([refreshOverview(), refreshFiles()]);
  };

  const handleRenameFile = async (newName: string) => {
    if (!fileToRename) return;
    await renameFile(fileToRename, newName);
    pushToast('success', 'Nama dokumen berhasil diperbarui');
    await refreshFiles();
  };

  const handleMoveFile = async (
    targetBucketId: string,
    targetFolderId: string
  ) => {
    if (!fileToMove) return;
    await moveFile(fileToMove, targetBucketId, targetFolderId);
    pushToast('success', `Dokumen "${fileToMove.file_name}" dipindahkan`);
    await Promise.all([refreshOverview(), refreshFiles()]);
  };

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;
    const deletedName = fileToDelete.file_name;
    await deleteFile(fileToDelete);
    pushToast('success', `Dokumen "${deletedName}" dihapus`);
    await Promise.all([refreshOverview(), refreshFiles()]);
  };

  const handleDownloadFile = async (file: FileRecord) => {
    try {
      await downloadFileToDevice(file);
    } catch (err) {
      pushToast(
        'error',
        'Gagal mengunduh file',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const handleInitializeMandatory = async () => {
    setIsSeedingBuckets(true);
    try {
      const res = await initializeMandatoryBucketsAndFolders();
      pushToast(
        'success',
        '5 Bucket Wajib & Struktur Folder Siap',
        `${res.bucketsCreated} bucket baru dan ${res.foldersCreated} folder baru ditambahkan.`
      );
      await refreshOverview();
    } catch (err) {
      pushToast(
        'error',
        'Gagal menginisialisasi bucket wajib',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsSeedingBuckets(false);
    }
  };

  const handleSeedSampleFiles = async () => {
    setIsSeedingFiles(true);
    try {
      const res = await seedUasSampleFiles();
      pushToast(
        'success',
        'Dokumen Contoh UAS Tersedia',
        `${res.uploadedCount} file contoh diunggah ke Supabase Storage (${res.skippedCount} sudah ada).`
      );
      await Promise.all([refreshOverview(), refreshFiles()]);
    } catch (err) {
      pushToast(
        'error',
        'Gagal mengisi file contoh UAS',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsSeedingFiles(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Hidden multi-file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.xlsx,.jpg,.jpeg"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelectedOrDropped(e.target.files);
          }
          e.target.value = '';
        }}
      />

      <Sidebar
        buckets={buckets}
        selectedBucketId={selectedBucketId}
        isConnected={isDatabaseReady}
        isLoading={isLoadingOverview}
        isSeedingBuckets={isSeedingBuckets}
        isSeedingFiles={isSeedingFiles}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectBucket={(bucketId) => {
          setSelectedBucketId(bucketId);
          setSelectedFolderId(null);
          setSearchQuery('');
        }}
        onOpenCreateBucket={() => setShowCreateBucket(true)}
        onRequestDeleteBucket={(bucket) => setBucketToDelete(bucket)}
        onInitializeMandatory={handleInitializeMandatory}
        onSeedSampleFiles={handleSeedSampleFiles}
        onOpenSetupGuide={() => setShowSetupGuide(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopBar
          selectedBucket={selectedBucket}
          selectedFolder={selectedFolder}
          searchQuery={searchQuery}
          searchAllBuckets={searchAllBuckets}
          isConnected={isDatabaseReady}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onNavigateRoot={() => {
            setSelectedFolderId(null);
            setSearchQuery('');
          }}
          onNavigateBucket={() => {
            setSelectedFolderId(null);
            setSearchQuery('');
          }}
          onSearchChange={(val) => setSearchQuery(val)}
          onToggleSearchScope={(all) => setSearchAllBuckets(all)}
          onOpenNewFolder={() => setFolderModalState({ mode: 'create' })}
          onTriggerUpload={handleTriggerUploadClick}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1280px] w-full mx-auto space-y-6">
          {/* Storage bucket warning banner if tables ready but storage bucket missing */}
          {connectionState.checked &&
            isDatabaseReady &&
            !connectionState.storageReady && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <span>{connectionState.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSetupGuide(true)}
                  className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white border border-amber-300 rounded-lg hover:bg-amber-100 whitespace-nowrap shrink-0"
                >
                  Lihat Panduan SQL
                </button>
              </div>
            )}

          {/* Case 1: Supabase not configured yet */}
          {connectionState.checked && !isDatabaseReady ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10 max-w-2xl mx-auto mt-6 text-center space-y-5">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto">
                <Database size={22} />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl font-bold text-slate-900">
                  Hubungkan Proyek Supabase Anda
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                  {connectionState.message} Jalankan script SQL skema database,
                  lalu masukkan URL dan Anon Key proyek Supabase Anda untuk
                  mulai mengelola bucket dan dokumen akademik.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSetupGuide(true)}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Buka Panduan &amp; Hubungkan Supabase
                </button>
              </div>
            </div>
          ) : connectionState.checked && buckets.length === 0 && !isLoadingOverview ? (
            /* Case 2: Connected to Supabase, zero buckets yet */
            <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10 max-w-2xl mx-auto mt-6 text-center space-y-5">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto">
                <Cloud size={22} />
              </div>
              <div className="space-y-2">
                <h1 className="text-xl font-bold text-slate-900">
                  Mulai Penyimpanan Akademik Terpusat
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                  Database Supabase sudah terhubung. Buat 5 bucket wajib beserta
                  struktur foldernya dalam satu klik, atau buat bucket baru
                  secara manual.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleInitializeMandatory}
                  disabled={isSeedingBuckets}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-60"
                >
                  <Sparkles size={16} />
                  <span>
                    {isSeedingBuckets
                      ? 'Menginisialisasi...'
                      : 'Inisialisasi 5 Bucket Wajib'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateBucket(true)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <Plus size={16} />
                  <span>Buat Bucket Manual</span>
                </button>
              </div>
            </div>
          ) : (
            /* Case 3: Active Workspace */
            <>
              {/* Active bucket summary header */}
              {selectedBucket && !debouncedSearch.trim() && (
                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shrink-0">
                      <HardDrive size={19} />
                    </div>
                    <div className="min-w-0">
                      <h1 className="text-lg font-bold text-slate-900 truncate">
                        {selectedBucket.bucket_name}
                      </h1>
                      <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>
                          {selectedBucket.description ||
                            'Penyimpanan dokumen terstruktur'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {selectedBucket.folder_count} folder
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {selectedBucket.file_count} file
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatBytes(selectedBucket.total_size)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFolderModalState({ mode: 'create' })}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <FolderPlus size={14} />
                      <span>Folder Baru</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBucketToDelete(selectedBucket)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors whitespace-nowrap"
                    >
                      <Trash2 size={14} />
                      <span>Hapus Bucket</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Folders inside active bucket */}
              {selectedBucket && !debouncedSearch.trim() && (
                <FolderSection
                  folders={bucketFolders}
                  selectedFolderId={selectedFolderId}
                  onSelectFolder={(folderId) =>
                    setSelectedFolderId((prev) =>
                      prev === folderId ? null : folderId
                    )
                  }
                  onRenameFolder={(folder) =>
                    setFolderModalState({ mode: 'rename', folder })
                  }
                  onDeleteFolder={(folder) => setFolderToDelete(folder)}
                />
              )}

              {/* File browser + Drag-drop + Drive CRUD */}
              {(selectedBucket || debouncedSearch.trim()) && (
                <FileBrowser
                  files={files}
                  selectedFolder={selectedFolder}
                  searchQuery={debouncedSearch}
                  isLoading={isLoadingFiles}
                  uploadQueue={uploadQueue}
                  onFilesDropped={handleFilesSelectedOrDropped}
                  onTriggerFilePicker={handleTriggerUploadClick}
                  onResetSearch={() => setSearchQuery('')}
                  onPreviewFile={(file) => setFileToPreview(file)}
                  onDownloadFile={handleDownloadFile}
                  onRenameFile={(file) => setFileToRename(file)}
                  onMoveFile={(file) => setFileToMove(file)}
                  onDeleteFile={(file) => setFileToDelete(file)}
                  onNavigateToLocation={(bucketId, folderId) => {
                    setSearchQuery('');
                    setSelectedBucketId(bucketId);
                    setSelectedFolderId(folderId);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      {showCreateBucket && (
        <CreateBucketModal
          onClose={() => setShowCreateBucket(false)}
          onSubmit={handleCreateBucket}
        />
      )}

      {bucketToDelete && (
        <DeleteBucketModal
          bucket={bucketToDelete}
          onClose={() => setBucketToDelete(null)}
          onConfirm={handleDeleteBucket}
        />
      )}

      {folderModalState && (
        <FolderModal
          mode={folderModalState.mode}
          initialName={folderModalState.folder?.folder_name ?? ''}
          bucketName={selectedBucket?.bucket_name}
          onClose={() => setFolderModalState(null)}
          onSubmit={handleCreateOrRenameFolder}
        />
      )}

      {folderToDelete && (
        <DeleteFolderModal
          folder={folderToDelete}
          onClose={() => setFolderToDelete(null)}
          onConfirm={handleDeleteFolder}
        />
      )}

      {fileToRename && (
        <RenameFileModal
          file={fileToRename}
          onClose={() => setFileToRename(null)}
          onSubmit={handleRenameFile}
        />
      )}

      {fileToMove && (
        <MoveFileModal
          file={fileToMove}
          buckets={buckets}
          folders={folders}
          onClose={() => setFileToMove(null)}
          onSubmit={handleMoveFile}
        />
      )}

      {fileToDelete && (
        <DeleteFileModal
          file={fileToDelete}
          onClose={() => setFileToDelete(null)}
          onConfirm={handleDeleteFile}
        />
      )}

      {fileToPreview && (
        <FilePreviewModal
          file={fileToPreview}
          onClose={() => setFileToPreview(null)}
          onDownload={handleDownloadFile}
        />
      )}

      {showFolderPickerModal && selectedBucket && (
        <SelectUploadFolderModal
          bucketName={selectedBucket.bucket_name}
          folders={bucketFolders}
          pendingFilesCount={pendingUploadFiles.length}
          onClose={() => {
            setShowFolderPickerModal(false);
            setPendingUploadFiles([]);
          }}
          onSelectFolder={(folderId) => {
            setShowFolderPickerModal(false);
            setSelectedFolderId(folderId);
            if (pendingUploadFiles.length > 0) {
              const queued = [...pendingUploadFiles];
              setPendingUploadFiles([]);
              uploadBatchToFolder(selectedBucket.id, folderId, queued);
            } else {
              setTimeout(() => fileInputRef.current?.click(), 50);
            }
          }}
          onCreateFolderInstead={() =>
            setFolderModalState({ mode: 'create' })
          }
        />
      )}

      {showSetupGuide && (
        <SetupGuideModal
          onClose={() => setShowSetupGuide(false)}
          onConnected={() => {
            checkAndLoad();
          }}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
