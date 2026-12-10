import {
  MANDATORY_BUCKETS,
  isSafeHttpUrl,
  sanitizeFileName,
  validateBucketName,
  validateFolderName,
  validateUploadFile,
} from '../lib/constants';
import { UAS_SAMPLE_FILE_SPECS, generateSampleFileObject } from '../lib/sampleFiles';
import { getSupabaseClient, getSupabaseCredentials } from '../lib/supabase';
import type { BucketRecord, FileRecord, FolderRecord } from '../types/storage';

function getStorageBucketName(): string {
  return getSupabaseCredentials().storageBucket;
}

function escapeLikePattern(input: string): string {
  return input.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export async function verifySupabaseConnection(): Promise<{
  connected: boolean;
  tablesReady: boolean;
  storageReady: boolean;
  message: string;
}> {
  try {
    const supabase = getSupabaseClient();
    const { error: tableErr } = await supabase
      .from('buckets')
      .select('id', { count: 'exact', head: true });

    if (tableErr) {
      return {
        connected: true,
        tablesReady: false,
        storageReady: false,
        message:
          'Terhubung ke Supabase, tetapi tabel database belum dibuat. Jalankan Script SQL di Panduan Setup.',
      };
    }

    const storageBucket = getStorageBucketName();
    const { error: storageErr } = await supabase.storage
      .from(storageBucket)
      .list('', { limit: 1 });

    if (storageErr) {
      return {
        connected: true,
        tablesReady: true,
        storageReady: false,
        message: `Tabel siap, tetapi Storage bucket "${storageBucket}" belum tersedia atau belum diizinkan.`,
      };
    }

    return {
      connected: true,
      tablesReady: true,
      storageReady: true,
      message: 'Terhubung ke Supabase PostgreSQL & Storage.',
    };
  } catch (err) {
    return {
      connected: false,
      tablesReady: false,
      storageReady: false,
      message:
        err instanceof Error ? err.message : 'Gagal terhubung ke proyek Supabase.',
    };
  }
}

export async function fetchWorkspaceOverview(): Promise<{
  buckets: BucketRecord[];
  folders: FolderRecord[];
}> {
  const supabase = getSupabaseClient();

  const [bucketsRes, foldersRes, filesRes] = await Promise.all([
    supabase
      .from('buckets')
      .select('id, bucket_name, description, created_at')
      .order('created_at', { ascending: true }),
    supabase
      .from('folders')
      .select('id, bucket_id, folder_name, created_at')
      .order('folder_name', { ascending: true }),
    supabase.from('files').select('id, bucket_id, folder_id, file_size'),
  ]);

  if (bucketsRes.error) throw new Error(bucketsRes.error.message);
  if (foldersRes.error) throw new Error(foldersRes.error.message);
  if (filesRes.error) throw new Error(filesRes.error.message);

  const folderCountsByBucket = new Map<string, number>();
  const fileCountsByBucket = new Map<string, number>();
  const fileSizeByBucket = new Map<string, number>();
  const fileCountsByFolder = new Map<string, number>();

  for (const folder of foldersRes.data ?? []) {
    folderCountsByBucket.set(
      folder.bucket_id,
      (folderCountsByBucket.get(folder.bucket_id) ?? 0) + 1
    );
  }

  for (const file of filesRes.data ?? []) {
    fileCountsByBucket.set(
      file.bucket_id,
      (fileCountsByBucket.get(file.bucket_id) ?? 0) + 1
    );
    fileSizeByBucket.set(
      file.bucket_id,
      (fileSizeByBucket.get(file.bucket_id) ?? 0) + Number(file.file_size || 0)
    );
    fileCountsByFolder.set(
      file.folder_id,
      (fileCountsByFolder.get(file.folder_id) ?? 0) + 1
    );
  }

  const buckets: BucketRecord[] = (bucketsRes.data ?? []).map((b) => ({
    id: b.id,
    bucket_name: b.bucket_name,
    description: b.description ?? '',
    created_at: b.created_at,
    folder_count: folderCountsByBucket.get(b.id) ?? 0,
    file_count: fileCountsByBucket.get(b.id) ?? 0,
    total_size: fileSizeByBucket.get(b.id) ?? 0,
  }));

  const folders: FolderRecord[] = (foldersRes.data ?? []).map((f) => ({
    id: f.id,
    bucket_id: f.bucket_id,
    folder_name: f.folder_name,
    created_at: f.created_at,
    file_count: fileCountsByFolder.get(f.id) ?? 0,
  }));

  return { buckets, folders };
}

export async function createBucket(
  rawName: string,
  description: string
): Promise<BucketRecord> {
  const check = validateBucketName(rawName);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('buckets')
    .insert({
      bucket_name: check.normalized,
      description: description.trim(),
    })
    .select('id, bucket_name, description, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Bucket "${check.normalized}" sudah ada.`);
    }
    throw new Error(error.message);
  }

  return {
    id: data.id,
    bucket_name: data.bucket_name,
    description: data.description ?? '',
    created_at: data.created_at,
    folder_count: 0,
    file_count: 0,
    total_size: 0,
  };
}

export async function deleteBucket(bucketId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();

  const { data: files, error: filesError } = await supabase
    .from('files')
    .select('file_path')
    .eq('bucket_id', bucketId);

  if (filesError) throw new Error(filesError.message);

  const paths = (files ?? []).map((f) => f.file_path).filter(Boolean);
  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    const { error: removeErr } = await supabase.storage
      .from(storageBucket)
      .remove(batch);
    if (removeErr) throw new Error(removeErr.message);
  }

  const { error: deleteErr } = await supabase
    .from('buckets')
    .delete()
    .eq('id', bucketId);

  if (deleteErr) throw new Error(deleteErr.message);
}

export async function createFolder(
  bucketId: string,
  rawName: string
): Promise<FolderRecord> {
  const check = validateFolderName(rawName);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('folders')
    .insert({
      bucket_id: bucketId,
      folder_name: check.normalized,
    })
    .select('id, bucket_id, folder_name, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Folder "${check.normalized}" sudah ada di bucket ini.`);
    }
    throw new Error(error.message);
  }

  return {
    id: data.id,
    bucket_id: data.bucket_id,
    folder_name: data.folder_name,
    created_at: data.created_at,
    file_count: 0,
  };
}

export async function renameFolder(
  folderId: string,
  rawName: string
): Promise<void> {
  const check = validateFolderName(rawName);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('folders')
    .update({ folder_name: check.normalized })
    .eq('id', folderId);

  if (error) {
    if (error.code === '23505') {
      throw new Error(`Nama folder "${check.normalized}" sudah digunakan.`);
    }
    throw new Error(error.message);
  }
}

export async function deleteFolder(folderId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();

  const { data: files, error: filesErr } = await supabase
    .from('files')
    .select('file_path')
    .eq('folder_id', folderId);

  if (filesErr) throw new Error(filesErr.message);

  const paths = (files ?? []).map((f) => f.file_path).filter(Boolean);
  for (let i = 0; i < paths.length; i += 100) {
    const batch = paths.slice(i, i + 100);
    const { error: removeErr } = await supabase.storage
      .from(storageBucket)
      .remove(batch);
    if (removeErr) throw new Error(removeErr.message);
  }

  const { error: deleteErr } = await supabase
    .from('folders')
    .delete()
    .eq('id', folderId);

  if (deleteErr) throw new Error(deleteErr.message);
}

interface JoinedFileRow {
  id: string;
  bucket_id: string;
  folder_id: string;
  file_name: string;
  file_path: string;
  file_type: FileRecord['file_type'];
  mime_type: string;
  file_size: number;
  uploaded_at: string;
  buckets?: { bucket_name: string } | { bucket_name: string }[] | null;
  folders?: { folder_name: string } | { folder_name: string }[] | null;
}

function mapJoinedFile(row: JoinedFileRow): FileRecord {
  const bucketRel = Array.isArray(row.buckets) ? row.buckets[0] : row.buckets;
  const folderRel = Array.isArray(row.folders) ? row.folders[0] : row.folders;
  return {
    id: row.id,
    bucket_id: row.bucket_id,
    folder_id: row.folder_id,
    file_name: row.file_name,
    file_path: row.file_path,
    file_type: row.file_type,
    mime_type: row.mime_type,
    file_size: Number(row.file_size || 0),
    uploaded_at: row.uploaded_at,
    bucket_name: bucketRel?.bucket_name,
    folder_name: folderRel?.folder_name,
  };
}

export async function fetchFiles(options: {
  bucketId?: string;
  folderId?: string;
  searchQuery?: string;
  searchAllBuckets?: boolean;
}): Promise<FileRecord[]> {
  const supabase = getSupabaseClient();
  const trimmedSearch = options.searchQuery?.trim() ?? '';

  let query = supabase
    .from('files')
    .select(
      'id, bucket_id, folder_id, file_name, file_path, file_type, mime_type, file_size, uploaded_at, buckets(bucket_name), folders(folder_name)'
    )
    .order('uploaded_at', { ascending: false });

  if (trimmedSearch) {
    query = query.ilike('file_name', `%${escapeLikePattern(trimmedSearch)}%`);
    if (!options.searchAllBuckets && options.bucketId) {
      query = query.eq('bucket_id', options.bucketId);
    }
  } else if (options.folderId) {
    query = query.eq('folder_id', options.folderId);
  } else if (options.bucketId) {
    query = query.eq('bucket_id', options.bucketId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as JoinedFileRow[]).map(mapJoinedFile);
}

export async function uploadFile(
  bucketId: string,
  folderId: string,
  file: File
): Promise<FileRecord> {
  const validation = validateUploadFile(file);
  if (
    !validation.valid ||
    !validation.fileType ||
    !validation.mimeType ||
    !validation.safeName
  ) {
    throw new Error(validation.error ?? 'File tidak valid.');
  }

  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();
  const uniquePrefix = crypto.randomUUID();
  const storagePath = `${bucketId}/${folderId}/${uniquePrefix}_${validation.safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from(storageBucket)
    .upload(storagePath, file, {
      contentType: validation.mimeType,
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Gagal mengunggah ke Storage: ${uploadErr.message}`);
  }

  const { data: inserted, error: dbErr } = await supabase
    .from('files')
    .insert({
      bucket_id: bucketId,
      folder_id: folderId,
      file_name: validation.safeName,
      file_path: storagePath,
      file_type: validation.fileType,
      mime_type: validation.mimeType,
      file_size: file.size,
    })
    .select(
      'id, bucket_id, folder_id, file_name, file_path, file_type, mime_type, file_size, uploaded_at, buckets(bucket_name), folders(folder_name)'
    )
    .single();

  if (dbErr) {
    await supabase.storage.from(storageBucket).remove([storagePath]);
    throw new Error(`Gagal menyimpan metadata file: ${dbErr.message}`);
  }

  return mapJoinedFile(inserted as unknown as JoinedFileRow);
}

export async function renameFile(
  fileRecord: FileRecord,
  rawNewName: string
): Promise<void> {
  const cleaned = sanitizeFileName(rawNewName);
  if (!cleaned) {
    throw new Error('Nama file tidak boleh kosong.');
  }

  const origExtIndex = fileRecord.file_name.lastIndexOf('.');
  const origExt = origExtIndex >= 0 ? fileRecord.file_name.slice(origExtIndex) : '';
  const newExtIndex = cleaned.lastIndexOf('.');
  const newExt = newExtIndex >= 0 ? cleaned.slice(newExtIndex).toLowerCase() : '';

  let finalName = cleaned;
  if (!newExt && origExt) {
    finalName = `${cleaned}${origExt}`;
  } else if (origExt && newExt !== origExt.toLowerCase()) {
    const isJpegPair =
      (origExt.toLowerCase() === '.jpg' || origExt.toLowerCase() === '.jpeg') &&
      (newExt === '.jpg' || newExt === '.jpeg');
    if (!isJpegPair) {
      throw new Error(
        `Ekstensi file harus tetap ${origExt.toUpperCase()} agar sesuai dengan format aslinya.`
      );
    }
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('files')
    .update({ file_name: finalName })
    .eq('id', fileRecord.id);

  if (error) throw new Error(error.message);
}

export async function moveFile(
  fileRecord: FileRecord,
  targetBucketId: string,
  targetFolderId: string
): Promise<void> {
  if (
    fileRecord.bucket_id === targetBucketId &&
    fileRecord.folder_id === targetFolderId
  ) {
    return;
  }

  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();
  const safeName = sanitizeFileName(fileRecord.file_name);
  const newPath = `${targetBucketId}/${targetFolderId}/${crypto.randomUUID()}_${safeName}`;

  const { error: moveStorageErr } = await supabase.storage
    .from(storageBucket)
    .move(fileRecord.file_path, newPath);

  if (moveStorageErr) {
    throw new Error(`Gagal memindahkan file di Storage: ${moveStorageErr.message}`);
  }

  const { error: updateErr } = await supabase
    .from('files')
    .update({
      bucket_id: targetBucketId,
      folder_id: targetFolderId,
      file_path: newPath,
    })
    .eq('id', fileRecord.id);

  if (updateErr) {
    await supabase.storage
      .from(storageBucket)
      .move(newPath, fileRecord.file_path);
    throw new Error(`Gagal memperbarui lokasi file: ${updateErr.message}`);
  }
}

export async function deleteFile(fileRecord: FileRecord): Promise<void> {
  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();

  const { error: storageErr } = await supabase.storage
    .from(storageBucket)
    .remove([fileRecord.file_path]);

  if (storageErr) {
    throw new Error(`Gagal menghapus objek di Storage: ${storageErr.message}`);
  }

  const { error: dbErr } = await supabase
    .from('files')
    .delete()
    .eq('id', fileRecord.id);

  if (dbErr) throw new Error(dbErr.message);
}

export async function getFilePreviewUrl(filePath: string): Promise<string> {
  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();

  const { data: signed, error: signedErr } = await supabase.storage
    .from(storageBucket)
    .createSignedUrl(filePath, 600);

  if (!signedErr && signed?.signedUrl && isSafeHttpUrl(signed.signedUrl)) {
    return signed.signedUrl;
  }

  const { data: pub } = supabase.storage
    .from(storageBucket)
    .getPublicUrl(filePath);

  if (pub?.publicUrl && isSafeHttpUrl(pub.publicUrl)) {
    return pub.publicUrl;
  }

  throw new Error('URL pratinjau file tidak tersedia atau tidak valid.');
}

export async function downloadFileToDevice(fileRecord: FileRecord): Promise<void> {
  const supabase = getSupabaseClient();
  const storageBucket = getStorageBucketName();

  const { data, error } = await supabase.storage
    .from(storageBucket)
    .download(fileRecord.file_path);

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal mengunduh file dari Supabase Storage.');
  }

  const objectUrl = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileRecord.file_name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function initializeMandatoryBucketsAndFolders(): Promise<{
  bucketsCreated: number;
  foldersCreated: number;
}> {
  const supabase = getSupabaseClient();

  const { data: existingBuckets, error: fetchErr } = await supabase
    .from('buckets')
    .select('id, bucket_name');

  if (fetchErr) throw new Error(fetchErr.message);

  const bucketMap = new Map<string, string>();
  for (const b of existingBuckets ?? []) {
    bucketMap.set(b.bucket_name, b.id);
  }

  let bucketsCreated = 0;
  for (const seed of MANDATORY_BUCKETS) {
    if (!bucketMap.has(seed.bucket_name)) {
      const { data: inserted, error: insertErr } = await supabase
        .from('buckets')
        .insert({
          bucket_name: seed.bucket_name,
          description: seed.description,
        })
        .select('id, bucket_name')
        .single();

      if (insertErr) throw new Error(insertErr.message);
      bucketMap.set(inserted.bucket_name, inserted.id);
      bucketsCreated += 1;
    }
  }

  const { data: existingFolders, error: folderFetchErr } = await supabase
    .from('folders')
    .select('bucket_id, folder_name');

  if (folderFetchErr) throw new Error(folderFetchErr.message);

  const folderKeys = new Set<string>(
    (existingFolders ?? []).map((f) => `${f.bucket_id}::${f.folder_name}`)
  );

  const foldersToInsert: { bucket_id: string; folder_name: string }[] = [];
  for (const seed of MANDATORY_BUCKETS) {
    const bucketId = bucketMap.get(seed.bucket_name);
    if (!bucketId) continue;
    for (const folderName of seed.folders) {
      const key = `${bucketId}::${folderName}`;
      if (!folderKeys.has(key)) {
        foldersToInsert.push({ bucket_id: bucketId, folder_name: folderName });
        folderKeys.add(key);
      }
    }
  }

  if (foldersToInsert.length > 0) {
    const { error: insertFoldersErr } = await supabase
      .from('folders')
      .insert(foldersToInsert);
    if (insertFoldersErr) throw new Error(insertFoldersErr.message);
  }

  return {
    bucketsCreated,
    foldersCreated: foldersToInsert.length,
  };
}

export async function seedUasSampleFiles(): Promise<{
  uploadedCount: number;
  skippedCount: number;
}> {
  await initializeMandatoryBucketsAndFolders();

  const supabase = getSupabaseClient();
  const { buckets, folders } = await fetchWorkspaceOverview();

  const bucketByName = new Map(buckets.map((b) => [b.bucket_name, b]));
  const folderByKey = new Map(
    folders.map((f) => [`${f.bucket_id}::${f.folder_name}`, f])
  );

  const { data: existingFiles, error: filesErr } = await supabase
    .from('files')
    .select('folder_id, file_name');

  if (filesErr) throw new Error(filesErr.message);

  const existingKeys = new Set(
    (existingFiles ?? []).map((f) => `${f.folder_id}::${f.file_name}`)
  );

  let uploadedCount = 0;
  let skippedCount = 0;

  for (const spec of UAS_SAMPLE_FILE_SPECS) {
    const bucket = bucketByName.get(spec.bucketName);
    if (!bucket) continue;
    const folder = folderByKey.get(`${bucket.id}::${spec.folderName}`);
    if (!folder) continue;

    const key = `${folder.id}::${spec.fileName}`;
    if (existingKeys.has(key)) {
      skippedCount += 1;
      continue;
    }

    const fileObj = await generateSampleFileObject(spec);
    await uploadFile(bucket.id, folder.id, fileObj);
    existingKeys.add(key);
    uploadedCount += 1;
  }

  return { uploadedCount, skippedCount };
}
