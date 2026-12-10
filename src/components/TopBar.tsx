import {
  ChevronRight,
  FolderPlus,
  Menu,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type { BucketRecord, FolderRecord } from '../types/storage';

interface TopBarProps {
  selectedBucket: BucketRecord | null;
  selectedFolder: FolderRecord | null;
  searchQuery: string;
  searchAllBuckets: boolean;
  isConnected: boolean;
  onOpenMobileMenu: () => void;
  onNavigateRoot: () => void;
  onNavigateBucket: () => void;
  onSearchChange: (value: string) => void;
  onToggleSearchScope: (allBuckets: boolean) => void;
  onOpenNewFolder: () => void;
  onTriggerUpload: () => void;
}

export function TopBar({
  selectedBucket,
  selectedFolder,
  searchQuery,
  searchAllBuckets,
  isConnected,
  onOpenMobileMenu,
  onNavigateRoot,
  onNavigateBucket,
  onSearchChange,
  onToggleSearchScope,
  onOpenNewFolder,
  onTriggerUpload,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Zone 1: Menu + Breadcrumb */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
            aria-label="Buka daftar bucket"
          >
            <Menu size={18} />
          </button>

          <nav
            aria-label="Navigasi lokasi"
            className="flex items-center gap-1.5 text-sm min-w-0 overflow-hidden"
          >
            <button
              type="button"
              onClick={onNavigateRoot}
              className={`font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedBucket
                  ? 'text-slate-500 hover:text-slate-900'
                  : 'text-slate-900 font-semibold'
              }`}
            >
              Buckets
            </button>

            {selectedBucket && (
              <>
                <ChevronRight
                  size={15}
                  className="text-slate-400 shrink-0"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={onNavigateBucket}
                  className={`truncate transition-colors ${
                    selectedFolder
                      ? 'text-slate-500 hover:text-slate-900 font-medium'
                      : 'text-slate-900 font-semibold'
                  }`}
                >
                  {selectedBucket.bucket_name}
                </button>
              </>
            )}

            {selectedFolder && (
              <>
                <ChevronRight
                  size={15}
                  className="text-slate-400 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-semibold text-slate-900 truncate">
                  {selectedFolder.folder_name}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Zone 2: Search input + Scope switch */}
        <div className="flex items-center gap-2 flex-1 md:max-w-md">
          <div className="relative flex-1 min-w-0">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              disabled={!isConnected}
              placeholder="Cari nama file..."
              aria-label="Cari file berdasarkan nama"
              className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none transition-colors disabled:opacity-60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
                aria-label="Hapus kata kunci pencarian"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div
            className="hidden sm:flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
            role="group"
            aria-label="Cakupan pencarian"
          >
            <button
              type="button"
              onClick={() => onToggleSearchScope(false)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !searchAllBuckets
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bucket Ini
            </button>
            <button
              type="button"
              onClick={() => onToggleSearchScope(true)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                searchAllBuckets
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Bucket
            </button>
          </div>
        </div>

        {/* Zone 3: Primary actions */}
        <div className="flex items-center gap-2 shrink-0">
          {selectedBucket && (
            <button
              type="button"
              onClick={onOpenNewFolder}
              disabled={!isConnected}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <FolderPlus size={15} className="text-slate-600" />
              <span>Folder Baru</span>
            </button>
          )}

          <button
            type="button"
            onClick={onTriggerUpload}
            disabled={!isConnected || !selectedBucket}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            <Upload size={15} />
            <span>Unggah File</span>
          </button>
        </div>
      </div>
    </header>
  );
}
