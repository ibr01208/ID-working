import { FlaskConical } from 'lucide-react';

/** Small pill shown on records seeded as simulated demo data. */
export function DemoRecordBadge({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 font-semibold text-violet-700 ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
      }`}
    >
      <FlaskConical className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      Simulated demo record
    </span>
  );
}
