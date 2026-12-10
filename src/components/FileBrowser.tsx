import { useState, type DragEvent } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  FolderInput,
  LayoutGrid,
  List,
  Loader2,
  MoreVertical,
  Pencil,
  SearchX,
  Trash2,
  UploadCloud,
  AlertCircle,
} from 'lucide-react';
import {
  MAX_FILE_SIZE_LABEL,
  formatBytes,
  formatDateTime,
} from '../lib/constants';
import type {
  AllowedFileType,
  FileRecord,
  FolderRecord,
  UploadProgressItem,
} from '../types/storage';
import { FileTypeIcon } from './FileTypeIcon';

interface FileBrowserProps {
  files: FileRecord[];
  selectedFolder: FolderRecord | null;
  searchQuery: string;
  isLoading: boolean;
  uploadQueue: UploadProgressItem[];
  onFilesDropped: (files: FileList) => void;
  onTriggerFilePicker: () => void;
  onResetSearch: () => void;
  onPreviewFile: (file: FileRecord) => void;
  onDownloadFile: (file: FileRecord) => void;
  onRenameFile: (file: FileRecord) => void;
  onMoveFile: (file: FileRecord) => void;
  onDeleteFile: (file: FileRecord) => void;
  onNavigateToLocation?: (bucketId: string, folderId: string) => void;
}

const FORMAT_FILTERS: ('ALL' | AllowedFileType)[] = [
  'ALL',
  'PDF',
  'DOCX',
  'XLSX',
  'JPG',
];

export function FileBrowser({
  files,
  selectedFolder,
  searchQuery,
  isLoading,
  uploadQueue,
  onFilesDropped,
  onTriggerFilePicker,
  onResetSearch,
  onPreviewFile,
  onDownloadFile,
  onRenameFile,
  onMoveFile,
  onDeleteFile,
  onNavigateToLocation,
}: FileBrowserProps) {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [formatFilter, setFormatFilter] = useState<'ALL' | AllowedFileType>(
    'ALL'
  );
  const [isDragOver, setIsDragOver] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const isSearching = searchQuery.trim().length > 0;
  const filteredFiles =
    formatFilter === 'ALL'
      ? files
      : files.filter((f) => f.file_type === formatFilter);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(e.dataTransfer.files);
    }
  };

  return (
    <section
      aria-label="Daftar dokumen"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative space-y-4"
    >
      {/* Drag-and-drop dropzone banner when inside a folder and not searching */}
      {selectedFolder && !isSearching && (
        <div
          onClick={onTriggerFilePicker}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onTriggerFilePicker();
            }
          }}
          className={`rounded-xl border border-dashed px-5 py-5 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isDragOver
              ? 'border-blue-500 bg-blue-50/80'
              : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50/60'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                isDragOver
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-600'
              }`}
            >
              <UploadCloud size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Seret &amp; lepas file ke folder{' '}
                <span className="text-blue-700">
                  {selectedFolder.folder_name}
                </span>
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Format PDF, DOCX, XLSX, atau JPG · Maksimal {MAX_FILE_SIZE_LABEL}{' '}
                per file · Atau klik area ini untuk memilih file
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-blue-600 whitespace-nowrap shrink-0">
            Pilih File
          </span>
        </div>
      )}

      {/* Drag overlay when dragging over entire file browser */}
      {isDragOver && !selectedFolder && !isSearching && (
        <div className="rounded-xl border-2 border-dashed border-blue-500 bg-blue-50/80 px-5 py-6 text-center">
          <p className="text-sm font-semibold text-blue-800">
            Lepaskan file untuk memilih folder tujuan unggah
          </p>
        </div>
      )}

      {/* Active upload queue */}
      {uploadQueue.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <p className="text-xs font-semibold text-slate-600">
            Proses Unggah ({uploadQueue.length})
          </p>
          <div className="space-y-1.5">
            {uploadQueue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 text-xs py-1"
              >
                <span className="truncate font-medium text-slate-800">
                  {item.fileName}
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {item.status === 'uploading' && (
                    <>
                      <Loader2
                        size={13}
                        className="animate-spin text-blue-600"
                      />
                      <span className="text-slate-500">Mengunggah...</span>
                    </>
                  )}
                  {item.status === 'done' && (
                    <>
                      <CheckCircle2 size={13} className="text-emerald-600" />
                      <span className="text-emerald-700 font-medium">
                        Selesai
                      </span>
                    </>
                  )}
                  {item.status === 'error' && (
                    <>
                      <AlertCircle size={13} className="text-red-600" />
                      <span className="text-red-600">
                        {item.error ?? 'Gagal'}
                      </span>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar: heading + format filter + list/grid switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs font-semibold text-slate-500 truncate">
            {isSearching
              ? `Hasil Pencarian "${searchQuery.trim()}" (${filteredFiles.length})`
              : selectedFolder
                ? `Dokumen di ${selectedFolder.folder_name} (${filteredFiles.length})`
                : `Semua Dokumen di Bucket (${filteredFiles.length})`}
          </h2>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Format filter */}
          <div
            className="flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
            role="group"
            aria-label="Filter format file"
          >
            {FORMAT_FILTERS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  formatFilter === fmt
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt === 'ALL' ? 'Semua' : fmt}
              </button>
            ))}
          </div>

          {/* View mode toggle */}
          <div
            className="flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
            role="group"
            aria-label="Mode tampilan"
          >
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Tampilan daftar"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Tampilan kisi"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Loading skeleton */}
      {isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="px-4 py-3 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="w-9 h-9 rounded-lg bg-slate-100 animate-pulse" />
                <div className="h-4 w-48 bg-slate-100 rounded animate-pulse" />
              </div>
              <div className="h-4 w-24 bg-slate-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : filteredFiles.length === 0 ? (
        /* Empty state */
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
            {isSearching ? <SearchX size={20} /> : <UploadCloud size={20} />}
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            {isSearching
              ? 'Dokumen tidak ditemukan'
              : formatFilter !== 'ALL'
                ? `Belum ada file berformat ${formatFilter}`
                : 'Belum ada dokumen di lokasi ini'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
            {isSearching
              ? `Tidak ada file yang cocok dengan kata kunci "${searchQuery.trim()}". Coba ubah kata kunci atau perluas pencarian ke semua bucket.`
              : selectedFolder
                ? `Unggah file PDF, DOCX, XLSX, atau JPG ke dalam folder ${selectedFolder.folder_name}.`
                : 'Pilih salah satu folder di atas atau unggah file baru untuk mulai menyimpan dokumen.'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {isSearching ? (
              <button
                type="button"
                onClick={onResetSearch}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Reset Pencarian
              </button>
            ) : formatFilter !== 'ALL' ? (
              <button
                type="button"
                onClick={() => setFormatFilter('ALL')}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Tampilkan Semua Format
              </button>
            ) : (
              <button
                type="button"
                onClick={onTriggerFilePicker}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Unggah File Pertama
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'list' ? (
        /* List View (High-Density Table) */
        <div className="rounded-xl border border-slate-200 bg-white overflow-visible">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pl-4 pr-3">Nama Dokumen</th>
                  {(!selectedFolder || isSearching) && (
                    <th className="py-2.5 px-3 hidden md:table-cell">
                      Lokasi
                    </th>
                  )}
                  <th className="py-2.5 px-3 hidden sm:table-cell">Format</th>
                  <th className="py-2.5 px-3 text-right hidden sm:table-cell">
                    Ukuran
                  </th>
                  <th className="py-2.5 px-3 hidden lg:table-cell">
                    Diunggah
                  </th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredFiles.map((file) => {
                  const isMenuOpen = openMenuId === file.id;
                  return (
                    <tr
                      key={file.id}
                      onDoubleClick={() => onPreviewFile(file)}
                      className="group hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-2.5 pl-4 pr-3 max-w-[240px] sm:max-w-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <FileTypeIcon type={file.file_type} size="sm" />
                          <button
                            type="button"
                            onClick={() => onPreviewFile(file)}
                            className="font-medium text-slate-900 hover:text-blue-700 truncate text-left"
                            title={file.file_name}
                          >
                            {file.file_name}
                          </button>
                        </div>
                      </td>

                      {(!selectedFolder || isSearching) && (
                        <td className="py-2.5 px-3 text-xs text-slate-600 hidden md:table-cell">
                          {onNavigateToLocation &&
                          file.bucket_name &&
                          file.folder_name ? (
                            <button
                              type="button"
                              onClick={() =>
                                onNavigateToLocation(
                                  file.bucket_id,
                                  file.folder_id
                                )
                              }
                              className="hover:text-blue-700 hover:underline truncate max-w-[220px] block text-left"
                            >
                              {file.bucket_name} / {file.folder_name}
                            </button>
                          ) : (
                            <span className="truncate block">
                              {file.folder_name ?? '-'}
                            </span>
                          )}
                        </td>
                      )}

                      <td className="py-2.5 px-3 text-xs font-mono text-slate-600 hidden sm:table-cell">
                        {file.file_type}
                      </td>

                      <td className="py-2.5 px-3 text-xs font-mono tabular-nums text-slate-600 text-right hidden sm:table-cell whitespace-nowrap">
                        {formatBytes(file.file_size)}
                      </td>

                      <td className="py-2.5 px-3 text-xs font-mono tabular-nums text-slate-500 hidden lg:table-cell whitespace-nowrap">
                        {formatDateTime(file.uploaded_at)}
                      </td>

                      <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 relative">
                          <button
                            type="button"
                            onClick={() => onPreviewFile(file)}
                            title="Pratinjau"
                            aria-label={`Pratinjau ${file.file_name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadFile(file)}
                            title="Unduh"
                            aria-label={`Unduh ${file.file_name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          >
                            <Download size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuId(isMenuOpen ? null : file.id)
                            }
                            aria-label={`Menu aksi lainnya untuk ${file.file_name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          >
                            <MoreVertical size={15} />
                          </button>

                          {isMenuOpen && (
                            <>
                              <div
                                className="fixed inset-0 z-10"
                                onClick={() => setOpenMenuId(null)}
                              />
                              <div className="absolute right-0 top-8 w-44 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-20 text-left">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onPreviewFile(file);
                                  }}
                                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                >
                                  <Eye size={13} className="text-slate-500" />
                                  <span>Pratinjau</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onDownloadFile(file);
                                  }}
                                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                >
                                  <Download
                                    size={13}
                                    className="text-slate-500"
                                  />
                                  <span>Unduh File</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onRenameFile(file);
                                  }}
                                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                >
                                  <Pencil
                                    size={13}
                                    className="text-slate-500"
                                  />
                                  <span>Ganti Nama</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onMoveFile(file);
                                  }}
                                  className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                                >
                                  <FolderInput
                                    size={13}
                                    className="text-slate-500"
                                  />
                                  <span>Pindahkan</span>
                                </button>
                                <div className="my-1 border-t border-slate-100" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onDeleteFile(file);
                                  }}
                                  className="w-full px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                                >
                                  <Trash2 size={13} />
                                  <span>Hapus File</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid View (Drive-style cards) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredFiles.map((file) => {
            const isMenuOpen = openMenuId === file.id;
            return (
              <div
                key={file.id}
                onDoubleClick={() => onPreviewFile(file)}
                className="relative rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors p-3.5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <FileTypeIcon type={file.file_type} size="md" />
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId(isMenuOpen ? null : file.id)
                      }
                      aria-label={`Menu file ${file.file_name}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <MoreVertical size={15} />
                    </button>

                    {isMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setOpenMenuId(null)}
                        />
                        <div className="absolute right-0 top-8 w-44 rounded-lg bg-white border border-slate-200 shadow-lg py-1 z-20">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onPreviewFile(file);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Eye size={13} className="text-slate-500" />
                            <span>Pratinjau</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDownloadFile(file);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Download size={13} className="text-slate-500" />
                            <span>Unduh File</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onRenameFile(file);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Pencil size={13} className="text-slate-500" />
                            <span>Ganti Nama</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onMoveFile(file);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <FolderInput size={13} className="text-slate-500" />
                            <span>Pindahkan</span>
                          </button>
                          <div className="my-1 border-t border-slate-100" />
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteFile(file);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                          >
                            <Trash2 size={13} />
                            <span>Hapus File</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onPreviewFile(file)}
                    className="text-sm font-semibold text-slate-900 hover:text-blue-700 truncate block w-full text-left"
                    title={file.file_name}
                  >
                    {file.file_name}
                  </button>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-1 truncate">
                    {file.file_type} · {formatBytes(file.file_size)}
                  </p>
                  {(!selectedFolder || isSearching) && file.folder_name && (
                    <p className="text-xs text-slate-500 truncate mt-1">
                      {file.bucket_name} / {file.folder_name}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onPreviewFile(file)}
                    className="text-xs font-medium text-blue-600 hover:text-blue-800"
                  >
                    Pratinjau
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadFile(file)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Unduh
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
