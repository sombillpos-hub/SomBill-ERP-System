// Universal SomBill 3D Export Dropdown Menu — PDF, Excel (.xlsx), CSV, JSON & Print.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Download,
  FileCode2,
  FileDown,
  FileSpreadsheet,
  FileText,
  Loader2,
  Printer,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  recordsToExportTable,
  runLuxuryExport,
  type ExportFormat,
  type ExportTable,
} from '@/lib/export-engine';

interface UniversalExportMenuProps {
  filename: string;
  label?: string;
  size?: 'sm' | 'md';
  /** Provide either a structured ExportTable builder OR raw record rows. */
  getTable?: () => ExportTable;
  getRows?: () => Record<string, unknown>[];
  title?: string;
  subtitle?: string;
  align?: 'left' | 'right';
}

const FORMATS: Array<{
  id: ExportFormat;
  label: string;
  badge: string;
  sub: string;
  icon: typeof FileText;
  color: string;
}> = [
  {
    id: 'pdf',
    label: 'PDF Document',
    badge: '.pdf',
    sub: 'Branded executive report',
    icon: FileText,
    color: 'text-[#E94312] bg-[#E94312]/12',
  },
  {
    id: 'xlsx',
    label: 'Excel Workbook',
    badge: '.xlsx',
    sub: 'Styled sheets + auto-filter',
    icon: FileSpreadsheet,
    color: 'text-[#0F9D6B] bg-[#0F9D6B]/12',
  },
  {
    id: 'csv',
    label: 'CSV Spreadsheet',
    badge: '.csv',
    sub: 'Universal UTF-8 format',
    icon: FileDown,
    color: 'text-[#2D6CDF] bg-[#2D6CDF]/12',
  },
  {
    id: 'json',
    label: 'JSON Data',
    badge: '.json',
    sub: 'Structured raw export',
    icon: FileCode2,
    color: 'text-[#7C4DFF] bg-[#7C4DFF]/12',
  },
  {
    id: 'print',
    label: 'Print Report',
    badge: 'Ctrl+P',
    sub: 'Clean executive print',
    icon: Printer,
    color: 'text-muted bg-surface-3',
  },
];

export function UniversalExportMenu({
  filename,
  label = 'Export',
  size = 'sm',
  getTable,
  getRows,
  title,
  subtitle,
  align = 'right',
}: UniversalExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<ExportFormat | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const handleExport = async (format: ExportFormat) => {
    setOpen(false);
    setBusy(format);
    const toastId = toast.loading(`Generating ${format.toUpperCase()}…`);
    try {
      const table: ExportTable = getTable
        ? getTable()
        : recordsToExportTable(
            getRows ? getRows() : [],
            title ??
              filename
                .replace(/[-_]+/g, ' ')
                .replace(/\b\w/g, (c) => c.toUpperCase()),
            subtitle
          );
      await runLuxuryExport(format, table, filename);
      toast.success(
        format === 'print'
          ? 'Print preview opened'
          : `${filename.replace(/\.(pdf|xlsx|csv|json)$/i, '')}.${format}`,
        {
          id: toastId,
          description:
            format === 'print'
              ? 'Ready to print or save as PDF'
              : 'Executive SomBill report downloaded',
        }
      );
    } catch (err) {
      toast.error('Export failed', {
        id: toastId,
        description: err instanceof Error ? err.message : 'Please try again',
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-surface-3 font-semibold text-fg transition hover:border-accent/50 hover:bg-surface-2 disabled:opacity-60 ${
          size === 'sm' ? 'h-9 px-3 text-xs' : 'h-10 px-4 text-sm'
        }`}
      >
        {busy ? (
          <Loader2 className="size-3.5 animate-spin text-accent" />
        ) : (
          <Download className="size-3.5 text-accent" />
        )}
        <span>{label}</span>
        <ChevronDown className={`size-3.5 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className={`absolute top-full z-[70] mt-2 w-64 overflow-hidden rounded-2xl border border-line-strong bg-surface-2 p-1.5 shadow-2xl backdrop-blur-xl ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-muted">
              Choose export format
            </div>
            <div className="space-y-0.5">
              {FORMATS.map((f) => {
                const Icon = f.icon;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => void handleExport(f.id)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-surface-3"
                  >
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${f.color}`}>
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-fg">{f.label}</span>
                      <span className="block truncate text-[10px] text-muted">{f.sub}</span>
                    </span>
                    <span className="mono rounded-md border border-line bg-surface-3 px-1.5 py-0.5 text-[10px] font-semibold text-muted">
                      {f.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
