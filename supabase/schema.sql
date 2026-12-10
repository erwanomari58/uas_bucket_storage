-- ============================================================================
-- Academic Bucket Storage Console - Supabase PostgreSQL & Storage Schema
-- Universitas Pamulang - UAS Cloud Computing
-- ============================================================================

-- 1. Tabel Buckets
CREATE TABLE IF NOT EXISTS public.buckets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT buckets_name_format CHECK (bucket_name ~ '^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$')
);

-- 2. Tabel Folders
CREATE TABLE IF NOT EXISTS public.folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_id UUID NOT NULL REFERENCES public.buckets(id) ON DELETE CASCADE,
  folder_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT folders_bucket_folder_unique UNIQUE (bucket_id, folder_name)
);

-- 3. Tabel Files
CREATE TABLE IF NOT EXISTS public.files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_id UUID NOT NULL REFERENCES public.buckets(id) ON DELETE CASCADE,
  folder_id UUID NOT NULL REFERENCES public.folders(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL UNIQUE,
  file_type TEXT NOT NULL CHECK (file_type IN ('PDF', 'DOCX', 'XLSX', 'JPG')),
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL CHECK (file_size > 0 AND file_size <= 10485760),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Indeks Pencarian & Performa
CREATE INDEX IF NOT EXISTS idx_folders_bucket_id ON public.folders(bucket_id);
CREATE INDEX IF NOT EXISTS idx_files_folder_id ON public.files(folder_id);
CREATE INDEX IF NOT EXISTS idx_files_bucket_id ON public.files(bucket_id);
CREATE INDEX IF NOT EXISTS idx_files_file_name ON public.files(file_name);

-- 5. Row Level Security (Akses Admin Langsung untuk Demo Publik UAS)
ALTER TABLE public.buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public buckets full access" ON public.buckets;
CREATE POLICY "Public buckets full access"
  ON public.buckets FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public folders full access" ON public.folders;
CREATE POLICY "Public folders full access"
  ON public.folders FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public files full access" ON public.files;
CREATE POLICY "Public files full access"
  ON public.files FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- 6. Supabase Storage Bucket ("academic-storage")
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'academic-storage',
  'academic-storage',
  true,
  10485760,
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public academic storage select" ON storage.objects;
CREATE POLICY "Public academic storage select"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'academic-storage');

DROP POLICY IF EXISTS "Public academic storage insert" ON storage.objects;
CREATE POLICY "Public academic storage insert"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'academic-storage');

DROP POLICY IF EXISTS "Public academic storage update" ON storage.objects;
CREATE POLICY "Public academic storage update"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'academic-storage')
  WITH CHECK (bucket_id = 'academic-storage');

DROP POLICY IF EXISTS "Public academic storage delete" ON storage.objects;
CREATE POLICY "Public academic storage delete"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'academic-storage');

-- 7. Data Awal Opsional: 5 Bucket Wajib & Struktur Folder
INSERT INTO public.buckets (bucket_name, description) VALUES
  ('bucket-akademik', 'Penyimpanan data mahasiswa'),
  ('bucket-dosen', 'Penyimpanan data dosen'),
  ('bucket-materi', 'Penyimpanan materi perkuliahan'),
  ('bucket-administrasi', 'Penyimpanan dokumen administrasi'),
  ('bucket-arsip', 'Penyimpanan arsip akademik')
ON CONFLICT (bucket_name) DO NOTHING;

INSERT INTO public.folders (bucket_id, folder_name)
SELECT b.id, f.folder_name
FROM public.buckets b
JOIN (VALUES
  ('bucket-akademik', 'Data_Mahasiswa'),
  ('bucket-akademik', 'Data_Nilai'),
  ('bucket-akademik', 'Kartu_Rencana_Studi'),
  ('bucket-akademik', 'Transkrip_Nilai'),
  ('bucket-dosen', 'Data_Dosen'),
  ('bucket-dosen', 'RPS'),
  ('bucket-dosen', 'Materi_Pengajaran'),
  ('bucket-materi', 'Materi_Kuliah'),
  ('bucket-materi', 'Modul_Pembelajaran'),
  ('bucket-materi', 'Presentasi'),
  ('bucket-administrasi', 'Surat_Masuk'),
  ('bucket-administrasi', 'Surat_Keluar'),
  ('bucket-administrasi', 'Dokumen_Administrasi'),
  ('bucket-arsip', 'Arsip_Akademik'),
  ('bucket-arsip', 'Arsip_Kelulusan'),
  ('bucket-arsip', 'Arsip_Tahun_Ajaran')
) AS f(bucket_name, folder_name)
ON b.bucket_name = f.bucket_name
ON CONFLICT (bucket_id, folder_name) DO NOTHING;
