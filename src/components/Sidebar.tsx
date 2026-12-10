import {
  Cloud,
  Database,
  FilePlus2,
  HardDrive,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatBytes } from '../lib/constants';
import type { BucketRecord } from '../types/storage';

interface SidebarProps {
  buckets: BucketRecord[];
  selectedBucketId: string | null;
  isConnected: boolean;
  isLoading: boolean;
  isSeedingBuckets: boolean;
  isSeedingFiles: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectBucket: (bucketId: string) => void;
  onOpenCreateBucket: () => void;
  onRequestDeleteBucket: (bucket: BucketRecord) => void;
  onInitializeMandatory: () => void;
  onSeedSampleFiles: () => void;
  onOpenSetupGuide: () => void;
}

export function Sidebar({
  buckets,
  selectedBucketId,
  isConnected,
  isLoading,
  isSeedingBuckets,
  isSeedingFiles,
  isOpenMobile,
  onCloseMobile,
  onSelectBucket,
  onOpenCreateBucket,
  onRequestDeleteBucket,
  onInitializeMandatory,
  onSeedSampleFiles,
  onOpenSetupGuide,
}: SidebarProps) {
  const totalFiles = buckets.reduce((sum, b) => sum + b.file_count, 0);
  const totalSize = buckets.reduce((sum, b) => sum + b.total_size, 0);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-100/80 border-r border-slate-200">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Cloud size={18} strokeWidth={2} />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900 truncate whitespace-nowrap">
            Academic Storage
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          aria-label="Tutup menu samping"
        >
          <X size={18} />
        </button>
      </div>

      {/* Primary Create Bucket button */}
      <div className="p-3.5 border-b border-slate-200/80 shrink-0">
        <button
          type="button"
          onClick={onOpenCreateBucket}
          disabled={!isConnected}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Plus size={16} strokeWidth={2.2} />
          <span>Buat Bucket</span>
        </button>
      </div>

      {/* Bucket list */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="flex items-center justify-between px-2 mb-2">
          <h2 className="text-xs font-semibold text-slate-500">
            Daftar Bucket
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {buckets.length}
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-2 px-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-14 rounded-lg bg-slate-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : buckets.length === 0 ? (
          <div className="px-2 py-6 text-center">
            <p className="text-xs text-slate-500 leading-relaxed">
              {isConnected
                ? 'Belum ada bucket tersimpan. Buat bucket baru atau gunakan inisialisasi otomatis.'
                : 'Hubungkan proyek Supabase untuk menampilkan daftar bucket.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {buckets.map((bucket) => {
              const isActive = bucket.id === selectedBucketId;
              return (
                <li key={bucket.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBucket(bucket.id);
                      onCloseMobile();
                    }}
                    className={`w-full text-left px-3 py-2.5 pr-9 rounded-lg border transition-colors flex items-start gap-2.5 ${
                      isActive
                        ? 'bg-white border-blue-200 text-blue-700'
                        : 'bg-transparent border-transparent hover:bg-white/80 hover:border-slate-200 text-slate-700'
                    }`}
                  >
                    <HardDrive
                      size={16}
                      className={`mt-0.5 shrink-0 ${
                        isActive ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isActive ? 'text-blue-700' : 'text-slate-900'
                        }`}
                      >
                        {bucket.bucket_name}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5 truncate">
                        {bucket.folder_count} folder · {bucket.file_count} file
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestDeleteBucket(bucket);
                    }}
                    title={`Hapus ${bucket.bucket_name}`}
                    aria-label={`Hapus bucket ${bucket.bucket_name}`}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer actions & storage summary */}
      <div className="p-3 border-t border-slate-200 bg-slate-100 space-y-2 shrink-0">
        {isConnected && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onInitializeMandatory}
              disabled={isSeedingBuckets || isSeedingFiles}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-700 text-xs font-medium text-slate-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Sparkles size={14} className="text-blue-600 shrink-0" />
              <span className="truncate">
                {isSeedingBuckets
                  ? 'Menginisialisasi...'
                  : 'Inisialisasi 5 Bucket Wajib'}
              </span>
            </button>

            <button
              type="button"
              onClick={onSeedSampleFiles}
              disabled={isSeedingBuckets || isSeedingFiles}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-700 text-xs font-medium text-slate-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <FilePlus2 size={14} className="text-emerald-600 shrink-0" />
              <span className="truncate">
                {isSeedingFiles
                  ? 'Mengunggah 15 file...'
                  : 'Isi 15 File Contoh UAS'}
              </span>
            </button>
          </div>
        )}

        <div className="pt-1 flex items-center justify-between text-xs text-slate-500 px-1">
          <span className="font-mono tabular-nums">
            {totalFiles} dokumen · {formatBytes(totalSize)}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenSetupGuide}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
        >
          <span className="flex items-center gap-2 truncate">
            <Database size={14} className="text-slate-500 shrink-0" />
            <span>Panduan Supabase &amp; Vercel</span>
          </span>
          <Settings2 size={13} className="text-slate-400 shrink-0" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-lg">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
