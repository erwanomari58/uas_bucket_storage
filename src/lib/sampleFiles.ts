import type { AllowedFileType } from '../types/storage';

interface SampleSpec {
  bucketName: string;
  folderName: string;
  fileName: string;
  fileType: AllowedFileType;
  title: string;
  subtitle: string;
}

export const UAS_SAMPLE_FILE_SPECS: SampleSpec[] = [
  // 1. bucket-akademik (3 files)
  {
    bucketName: 'bucket-akademik',
    folderName: 'Data_Mahasiswa',
    fileName: 'Rekap_Data_Mahasiswa_SI_2026.pdf',
    fileType: 'PDF',
    title: 'Rekapitulasi Data Mahasiswa S-1 Sistem Informasi',
    subtitle: 'Universitas Pamulang · Semester Gasal 2026/2027',
  },
  {
    bucketName: 'bucket-akademik',
    folderName: 'Data_Nilai',
    fileName: 'Daftar_Nilai_Cloud_Computing.xlsx',
    fileType: 'XLSX',
    title: 'Daftar Nilai Akhir Mata Kuliah Cloud Computing',
    subtitle: 'Kelas 07SIFE001 · Program Studi Sistem Informasi',
  },
  {
    bucketName: 'bucket-akademik',
    folderName: 'Kartu_Rencana_Studi',
    fileName: 'Kartu_Rencana_Studi_Contoh.jpg',
    fileType: 'JPG',
    title: 'Dokumen Scan Kartu Rencana Studi (KRS)',
    subtitle: 'Arsip Validasi Akademik Mahasiswa',
  },

  // 2. bucket-dosen (3 files)
  {
    bucketName: 'bucket-dosen',
    folderName: 'Data_Dosen',
    fileName: 'Profil_Dosen_Sistem_Informasi.docx',
    fileType: 'DOCX',
    title: 'Data Induk Dosen Tetap Sistem Informasi',
    subtitle: 'Fakultas Ilmu Komputer · Universitas Pamulang',
  },
  {
    bucketName: 'bucket-dosen',
    folderName: 'RPS',
    fileName: 'RPS_Cloud_Computing_2026.pdf',
    fileType: 'PDF',
    title: 'Rencana Pembelajaran Semester (RPS) Cloud Computing',
    subtitle: 'SKS: 3 · Kode MK: SIF0412',
  },
  {
    bucketName: 'bucket-dosen',
    folderName: 'Materi_Pengajaran',
    fileName: 'Jadwal_Asistensi_Dosen.xlsx',
    fileType: 'XLSX',
    title: 'Jadwal Pengajaran & Bimbingan Akademik',
    subtitle: 'Semester Gasal 2026/2027',
  },

  // 3. bucket-materi (3 files)
  {
    bucketName: 'bucket-materi',
    folderName: 'Materi_Kuliah',
    fileName: 'Pertemuan_05_Object_Storage_Cloud.pdf',
    fileType: 'PDF',
    title: 'Modul Pertemuan 05: Arsitektur Bucket & Object Storage',
    subtitle: 'Mata Kuliah Cloud Computing · Universitas Pamulang',
  },
  {
    bucketName: 'bucket-materi',
    folderName: 'Modul_Pembelajaran',
    fileName: 'Panduan_Praktikum_Cloud_Storage.docx',
    fileType: 'DOCX',
    title: 'Modul Praktikum Implementasi Bucket Storage',
    subtitle: 'Lab Cloud Computing S-1 Sistem Informasi',
  },
  {
    bucketName: 'bucket-materi',
    folderName: 'Presentasi',
    fileName: 'Diagram_Arsitektur_Cloud_Storage.jpg',
    fileType: 'JPG',
    title: 'Diagram Alur Bucket, Folder, dan Object Storage',
    subtitle: 'Materi Visual Perkuliahan Cloud Computing',
  },

  // 4. bucket-administrasi (3 files)
  {
    bucketName: 'bucket-administrasi',
    folderName: 'Surat_Masuk',
    fileName: 'Surat_Edaran_UAS_Gasal_2026.pdf',
    fileType: 'PDF',
    title: 'Surat Edaran Pelaksanaan Ujian Akhir Semester',
    subtitle: 'Biro Administrasi Akademik Universitas Pamulang',
  },
  {
    bucketName: 'bucket-administrasi',
    folderName: 'Surat_Keluar',
    fileName: 'Berita_Acara_Pengelolaan_Dokumen.docx',
    fileType: 'DOCX',
    title: 'Berita Acara Digitalisasi Arsip Program Studi',
    subtitle: 'Administrasi Sistem Informasi S-1',
  },
  {
    bucketName: 'bucket-administrasi',
    folderName: 'Dokumen_Administrasi',
    fileName: 'Rekap_Inventaris_Dokumen_2026.xlsx',
    fileType: 'XLSX',
    title: 'Rekapitulasi Inventaris Dokumen Administrasi',
    subtitle: 'Tahun Akademik 2026/2027',
  },

  // 5. bucket-arsip (3 files)
  {
    bucketName: 'bucket-arsip',
    folderName: 'Arsip_Akademik',
    fileName: 'Arsip_Kurikulum_SI_2026.pdf',
    fileType: 'PDF',
    title: 'Dokumen Arsip Kurikulum Program Studi SI',
    subtitle: 'Standar Akademik Universitas Pamulang',
  },
  {
    bucketName: 'bucket-arsip',
    folderName: 'Arsip_Kelulusan',
    fileName: 'Rekap_Yudisium_Gelombang_1.xlsx',
    fileType: 'XLSX',
    title: 'Rekapitulasi Data Kelulusan & Yudisium',
    subtitle: 'Arsip Resmi Program Studi Sistem Informasi',
  },
  {
    bucketName: 'bucket-arsip',
    folderName: 'Arsip_Tahun_Ajaran',
    fileName: 'Dokumentasi_Akreditasi_Lab_Cloud.jpg',
    fileType: 'JPG',
    title: 'Dokumentasi Arsip Tahun Ajaran 2026/2027',
    subtitle: 'Arsip Visual Laboratorium Cloud Computing',
  },
];

function createMinimalPdfBytes(title: string, subtitle: string): Uint8Array {
  const safeTitle = title.replace(/[()\\]/g, '');
  const safeSub = subtitle.replace(/[()\\]/g, '');
  const streamContent = `BT\n/F1 16 Tf\n56 740 Td\n(${safeTitle}) Tj\n0 -26 Td\n/F1 11 Tf\n(${safeSub}) Tj\n0 -28 Td\n(Dokumen uji resmi untuk simulasi Academic Bucket Storage Console.) Tj\nET`;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

async function createJpegBlob(title: string, subtitle: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(48, 48, 864, 444);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, 864, 444);

    ctx.fillStyle = '#2563eb';
    ctx.fillRect(48, 48, 864, 12);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(title.slice(0, 48), 88, 140);

    ctx.fillStyle = '#475569';
    ctx.font = '18px sans-serif';
    ctx.fillText(subtitle, 88, 184);

    ctx.strokeStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(88, 224);
    ctx.lineTo(872, 224);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '16px monospace';
    ctx.fillText('Institusi : Universitas Pamulang (Sistem Informasi S-1)', 88, 280);
    ctx.fillText('Mata Kuliah: Cloud Computing - Simulasi Bucket Storage', 88, 316);
    ctx.fillText('Status     : Dokumen Uji Terverifikasi (JPG)', 88, 352);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Gagal membuat gambar JPG contoh.'));
      },
      'image/jpeg',
      0.9
    );
  });
}

// Minimal valid stored-ZIP builder so seeded DOCX/XLSX files have valid container bytes
function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createSimpleZip(entries: { name: string; content: string }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const totalLength = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    output.set(part, cursor);
    cursor += part.length;
  }
  return output;
}

function createMinimalDocxBytes(title: string, subtitle: string): Uint8Array {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return createSimpleZip([
    {
      name: '[Content_Types].xml',
      content:
        '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    },
    {
      name: '_rels/.rels',
      content:
        '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    },
    {
      name: 'word/document.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${esc(title)}</w:t></w:r></w:p><w:p><w:r><w:t>${esc(subtitle)}</w:t></w:r></w:p></w:body></w:document>`,
    },
  ]);
}

function createMinimalXlsxBytes(title: string, subtitle: string): Uint8Array {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return createSimpleZip([
    {
      name: '[Content_Types].xml',
      content:
        '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    },
    {
      name: '_rels/.rels',
      content:
        '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    },
    {
      name: 'xl/workbook.xml',
      content:
        '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="Data" sheetId="1" r:id="rId1" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/></sheets></workbook>',
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content:
        '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    },
    {
      name: 'xl/worksheets/sheet1.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>${esc(title)}</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>${esc(subtitle)}</t></is></c></row></sheetData></worksheet>`,
    },
  ]);
}

function toBlobPart(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function generateSampleFileObject(spec: SampleSpec): Promise<File> {
  if (spec.fileType === 'PDF') {
    const bytes = createMinimalPdfBytes(spec.title, spec.subtitle);
    return new File([toBlobPart(bytes)], spec.fileName, {
      type: 'application/pdf',
    });
  }
  if (spec.fileType === 'JPG') {
    const blob = await createJpegBlob(spec.title, spec.subtitle);
    return new File([blob], spec.fileName, { type: 'image/jpeg' });
  }
  if (spec.fileType === 'DOCX') {
    const bytes = createMinimalDocxBytes(spec.title, spec.subtitle);
    return new File([toBlobPart(bytes)], spec.fileName, {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
  }
  const bytes = createMinimalXlsxBytes(spec.title, spec.subtitle);
  return new File([toBlobPart(bytes)], spec.fileName, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
