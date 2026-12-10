import { FileSpreadsheet, FileText, Image as ImageIcon } from 'lucide-react';
import type { AllowedFileType } from '../types/storage';

interface FileTypeIconProps {
  type: AllowedFileType;
  size?: 'sm' | 'md' | 'lg';
}

const STYLE_MAP: Record<
  AllowedFileType,
  { bg: string; text: string; border: string }
> = {
  PDF: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  DOCX: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  XLSX: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  JPG: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
};

export function FileTypeIcon({ type, size = 'md' }: FileTypeIconProps) {
  const palette = STYLE_MAP[type] ?? STYLE_MAP.PDF;
  const boxSize =
    size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const iconSize = size === 'lg' ? 20 : size === 'sm' ? 14 : 17;

  return (
    <div
      className={`${boxSize} ${palette.bg} ${palette.text} border ${palette.border} rounded-lg flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {type === 'JPG' ? (
        <ImageIcon size={iconSize} strokeWidth={1.8} />
      ) : type === 'XLSX' ? (
        <FileSpreadsheet size={iconSize} strokeWidth={1.8} />
      ) : (
        <FileText size={iconSize} strokeWidth={1.8} />
      )}
    </div>
  );
}
