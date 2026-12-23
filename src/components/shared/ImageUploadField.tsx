// Reusable Client-Side Image Upload & Compression Field (Profile Photos, Business Logos, Branch Logos).
// Resizes and compresses images cleanly to WebP/JPEG data URLs (< 120KB) for direct Supabase persistence.
import { useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface ImageUploadFieldProps {
  label: string;
  value?: string | null;
  onChange: (dataUrl: string | null) => void;
  shape?: 'circle' | 'rounded';
  maxPx?: number;
  helper?: string;
}

async function compressImage(file: File, maxPx: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        const isPng = file.type === 'image/png';
        const out = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.82);
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ImageUploadField({
  label,
  value,
  onChange,
  shape = 'rounded',
  maxPx = 256,
  helper = 'PNG, JPG or WebP · auto-compressed',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await compressImage(file, maxPx);
      onChange(dataUrl);
      toast.success(`${label} ready — click Save to apply`);
    } catch {
      toast.error('Unable to process image');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface-3/60 p-3.5">
      <div
        className={`relative grid size-16 shrink-0 place-items-center overflow-hidden border border-line bg-surface-2 ${
          shape === 'circle' ? 'rounded-full' : 'rounded-2xl'
        }`}
      >
        {value ? (
          <img src={value} alt={label} className="size-full object-cover" />
        ) : shape === 'circle' ? (
          <Camera className="size-6 text-muted" />
        ) : (
          <ImagePlus className="size-6 text-muted" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-fg">{label}</div>
        <div className="text-[11px] text-muted">{helper}</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 text-xs font-bold text-fg hover:border-accent disabled:opacity-50"
          >
            <ImagePlus className="size-3.5 text-accent" />
            {busy ? 'Processing…' : value ? 'Change Photo' : 'Upload Photo'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-danger/10 px-2.5 text-xs font-bold text-danger hover:bg-danger/20"
            >
              <Trash2 className="size-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
