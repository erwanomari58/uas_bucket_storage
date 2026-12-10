import { useState } from 'react';
import {
  Folder,
  FolderOpen,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { FolderRecord } from '../types/storage';

interface FolderSectionProps {
  folders: FolderRecord[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string) => void;
  onRenameFolder: (folder: FolderRecord) => void;
  onDeleteFolder: (folder: FolderRecord) => void;
}

export function FolderSection({
  folders,
  selectedFolderId,
  onSelectFolder,
  onRenameFolder,
  onDeleteFolder,
}: FolderSectionProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  if (folders.length === 0) return null;

  return (
    <section aria-label="Daftar folder">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-slate-500">
          Folder ({folders.length})
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {folders.map((folder) => {
          const isSelected = folder.id === selectedFolderId;
          const isMenuOpen = openMenuId === folder.id;

          return (
            <div
              key={folder.id}
              className={`relative group rounded-xl border transition-colors ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-300'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="w-full text-left px-3.5 py-3 pr-10 flex items-center gap-3 min-w-0"
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isSelected ? (
                    <FolderOpen size={18} strokeWidth={1.8} />
                  ) : (
                    <Folder size={18} strokeWidth={1.8} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-semibold truncate ${
                      isSelected ? 'text-blue-800' : 'text-slate-900'
                    }`}
                  >
                    {folder.folder_name}
                  </p>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                    {folder.file_count} file
                  </p>
                </div>
              </button>

              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuId(isMenuOpen ? null : folder.id);
                  }}
                  aria-label={`Aksi folder ${folder.folder_name}`}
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
                    <div className="absolute right-0 mt-1 w-40 rounded-lg bg-white border border-slate-200 shadow-md py-1 z-20">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onRenameFolder(folder);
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
                          onDeleteFolder(folder);
                        }}
                        className="w-full px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <Trash2 size={13} />
                        <span>Hapus Folder</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
