import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  Globe,
  Loader2,
  X,
} from 'lucide-react';
import { DEFAULT_STORAGE_BUCKET } from '../lib/constants';
import { SUPABASE_SETUP_SQL } from '../lib/schemaText';
import {
  clearRuntimeSupabaseCredentials,
  getSupabaseCredentials,
  setRuntimeSupabaseCredentials,
} from '../lib/supabase';
import { verifySupabaseConnection } from '../services/storageService';

interface SetupGuideModalProps {
  onClose: () => void;
  onConnected: () => void;
}

export function SetupGuideModal({
  onClose,
  onConnected,
}: SetupGuideModalProps) {
  const current = getSupabaseCredentials();
  const [activeTab, setActiveTab] = useState<'connect' | 'sql' | 'vercel'>(
    'connect'
  );
  const [url, setUrl] = useState(current.url);
  const [anonKey, setAnonKey] = useState(current.anonKey);
  const [storageBucket, setStorageBucket] = useState(
    current.storageBucket || DEFAULT_STORAGE_BUCKET
  );
  const [isTesting, setIsTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusOk, setStatusOk] = useState<boolean | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleTestAndSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setStatusMessage(null);
    setStatusOk(null);

    try {
      setRuntimeSupabaseCredentials(url, anonKey, storageBucket);
      const result = await verifySupabaseConnection();
      setStatusMessage(result.message);
      setStatusOk(result.connected && result.tablesReady && result.storageReady);
      if (result.connected && result.tablesReady) {
        onConnected();
      }
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'Gagal menghubungkan ke Supabase.'
      );
      setStatusOk(false);
    } finally {
      setIsTesting(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Database size={17} className="text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Panduan Konfigurasi Supabase &amp; Vercel
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Tutup panduan"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-1 shrink-0 bg-slate-50/70">
          <button
            type="button"
            onClick={() => setActiveTab('connect')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'connect'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Koneksi Supabase
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sql')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'sql'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Script SQL Database
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vercel')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'vercel'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            3. Deploy ke Vercel
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          {activeTab === 'connect' && (
            <form onSubmit={handleTestAndSave} className="space-y-4">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                Status saat ini:{' '}
                <span className="font-semibold text-slate-900">
                  {current.source === 'env'
                    ? 'Terhubung via Environment Variable (.env / Vercel)'
                    : current.source === 'runtime'
                      ? 'Terhubung via Pengaturan Sesi Browser'
                      : 'Belum terhubung ke proyek Supabase'}
                </span>
              </div>

              <div>
                <label
                  htmlFor="sb-url"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Supabase Project URL (VITE_SUPABASE_URL)
                </label>
                <input
                  id="sb-url"
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sb-key"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Supabase Anon / Publishable Key (VITE_SUPABASE_ANON_KEY)
                </label>
                <input
                  id="sb-key"
                  type="text"
                  required
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sb-bucket"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nama Storage Bucket Utama (VITE_SUPABASE_STORAGE_BUCKET)
                </label>
                <input
                  id="sb-bucket"
                  type="text"
                  value={storageBucket}
                  onChange={(e) => setStorageBucket(e.target.value)}
                  placeholder="academic-storage"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              {statusMessage && (
                <div
                  className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                    statusOk
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2">
                {current.source === 'runtime' ? (
                  <button
                    type="button"
                    onClick={() => {
                      clearRuntimeSupabaseCredentials();
                      setUrl('');
                      setAnonKey('');
                      setStatusMessage('Pengaturan sesi telah dihapus.');
                      setStatusOk(null);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-red-600"
                  >
                    Putuskan Sesi
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={isTesting}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 flex items-center gap-1.5"
                  >
                    {isTesting && (
                      <Loader2 size={13} className="animate-spin" />
                    )}
                    <span>Uji &amp; Hubungkan</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'sql' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Salin dan jalankan script berikut pada menu{' '}
                  <strong className="text-slate-900">SQL Editor</strong> di
                  Dashboard Supabase Anda untuk membuat tabel{' '}
                  <code className="font-mono">buckets</code>,{' '}
                  <code className="font-mono">folders</code>,{' '}
                  <code className="font-mono">files</code>, serta bucket Storage{' '}
                  <code className="font-mono">academic-storage</code>.
                </p>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  {copiedSql ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedSql ? 'Tersalin' : 'Salin SQL'}</span>
                </button>
              </div>

              <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto max-h-80 leading-relaxed">
                {SUPABASE_SETUP_SQL}
              </pre>
            </div>
          )}

          {activeTab === 'vercel' && (
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <Globe size={16} className="text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Siap Deploy ke Vercel (Zero-Config Vite SPA)
                  </p>
                  <p className="mt-1">
                    Berkas <code className="font-mono">vercel.json</code> sudah
                    disiapkan untuk menangani routing SPA dan header keamanan.
                  </p>
                </div>
              </div>

              <ol className="list-decimal pl-5 space-y-2.5">
                <li>
                  Pastikan Anda sudah menjalankan{' '}
                  <strong>Script SQL Database</strong> di proyek Supabase.
                </li>
                <li>
                  Push kode proyek ini ke repositori GitHub, lalu impor proyek
                  di dashboard <strong>Vercel</strong>.
                </li>
                <li>
                  Pada menu <strong>Project Settings &rarr; Environment Variables</strong>{' '}
                  di Vercel, tambahkan tiga variabel berikut:
                  <div className="mt-2 p-3 rounded-lg bg-slate-900 text-slate-100 font-mono space-y-1">
                    <div>VITE_SUPABASE_URL=https://proyek-anda.supabase.co</div>
                    <div>VITE_SUPABASE_ANON_KEY=kunci-anon-proyek-anda</div>
                    <div>VITE_SUPABASE_STORAGE_BUCKET=academic-storage</div>
                  </div>
                </li>
                <li>
                  Klik <strong>Deploy</strong>. Aplikasi dapat langsung diakses
                  secara publik melalui domain <code className="font-mono">.vercel.app</code>.
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
