// Reusable Password Strength Meter (Weak -> Fair -> Good -> Strong -> Very Strong).
import { ShieldCheck, ShieldAlert } from 'lucide-react';

export function evaluatePasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  labelSo: string;
  color: string;
} {
  if (!password) {
    return { score: 0, label: 'Enter password', labelSo: 'Geli furaha sirta', color: 'bg-line' };
  }
  let pts = 0;
  if (password.length >= 8) pts++;
  if (password.length >= 12) pts++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) pts++;
  if (/\d/.test(password)) pts++;
  if (/[^A-Za-z0-9]/.test(password)) pts++;

  if (pts <= 1) return { score: 1, label: 'Weak', labelSo: 'Daciif', color: 'bg-danger' };
  if (pts === 2) return { score: 2, label: 'Fair', labelSo: 'Dhexdhexaad', color: 'bg-warning' };
  if (pts === 3) return { score: 3, label: 'Good', labelSo: 'Fiican', color: 'bg-info' };
  if (pts === 4) return { score: 4, label: 'Strong', labelSo: 'Adag', color: 'bg-success' };
  return { score: 4, label: 'Very Strong', labelSo: 'Aad u adag', color: 'bg-emerald-500' };
}

export function PasswordStrengthMeter({
  password,
  lang = 'en',
}: {
  password: string;
  lang?: 'en' | 'so';
}) {
  if (!password) return null;
  const { score, label, labelSo, color } = evaluatePasswordStrength(password);
  const text = lang === 'so' ? labelSo : label;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              score >= step ? color : 'bg-surface-3'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1 text-muted">
          {score >= 3 ? (
            <ShieldCheck className="size-3.5 text-success" />
          ) : (
            <ShieldAlert className="size-3.5 text-warning" />
          )}
          {lang === 'so' ? 'Awoodda furaha:' : 'Password strength:'}
        </span>
        <span className={score >= 3 ? 'text-success' : score === 2 ? 'text-warning' : 'text-danger'}>
          {text}
        </span>
      </div>
    </div>
  );
}
