import { useEffect, useMemo, useState } from 'react';
import { Upload, FileText, Inbox, CheckCircle2, Clock, XCircle, Info, Sparkles } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { DemoRecordBadge } from '@/components/DemoRecordBadge';
import { Modal } from '@/components/Modal';
import { documentTypeLabel, formatDate } from '@/lib/format';
import { getApplications, getUserApplications } from '@/lib/storage';
import { advancePendingReviews } from '@/lib/id';
import type { Route } from '@/App';
import type { ApplicationStatus, IDApplication, StoredUser } from '@/types';

interface DashboardPageProps {
  user: StoredUser;
  onNavigate: (route: Route) => void;
  refreshKey: number;
}

const filters: { value: ApplicationStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const summaryCards: { status: ApplicationStatus; icon: typeof Clock; label: string; active: string }[] = [
  { status: 'pending', icon: Clock, label: 'Pending review', active: 'bg-amber-50 border-amber-200 text-amber-800' },
  { status: 'approved', icon: CheckCircle2, label: 'Approved', active: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  { status: 'rejected', icon: XCircle, label: 'Rejected', active: 'bg-red-50 border-red-200 text-red-800' },
];

export function DashboardPage({ user, onNavigate, refreshKey }: DashboardPageProps) {
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all');
  const [selected, setSelected] = useState<IDApplication | null>(null);
  const [justUpdated, setJustUpdated] = useState(0);

  const apps = useMemo(
    () => getUserApplications(user.id),
    [user.id, refreshKey, justUpdated]
  );

  const counts = useMemo(
    () => ({
      all: apps.length,
      pending: apps.filter((a) => a.status === 'pending').length,
      approved: apps.filter((a) => a.status === 'approved').length,
      rejected: apps.filter((a) => a.status === 'rejected').length,
    }),
    [apps]
  );

  const visible = filter === 'all' ? apps : counts[filter] > 0 ? apps.filter((a) => a.status === filter) : [];

  // Demo behaviour: pending applications may finish their simulated review when
  // the dashboard is opened, so statuses visibly progress over time.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      advancePendingReviews();
      setJustUpdated((n) => n + 1);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [refreshKey]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-900 tracking-tight">Verification dashboard</h1>
          <p className="mt-1.5 text-blue-600">Track every application you have submitted, {user.fullName.split(' ')[0]}.</p>
        </div>
        <button
          onClick={() => onNavigate('upload')}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
        >
          <Upload className="w-5 h-5" />
          New application
        </button>
      </header>

      {apps.some((a) => a.status === 'pending' && Date.now() - new Date(a.submittedAt).getTime() < 60_000) && (
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-800">
          <Sparkles className="w-4 h-4 flex-shrink-0 text-blue-500" />
          Application received — its simulated status will appear here shortly.
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 mb-6">
        {summaryCards.map(({ status, icon: Icon, label, active }) => (
          <button
            key={status}
            onClick={() => setFilter(filter === status ? 'all' : status)}
            className={`rounded-2xl border p-4 text-left transition-all active:scale-[.98] ${
              filter === status ? `${active} shadow-sm` : 'bg-white border-blue-100 hover:border-blue-300'
            }`}
          >
            <Icon className={`w-5 h-5 ${filter === status ? '' : 'text-blue-400'}`} />
            <span className="mt-2 block text-2xl font-extrabold text-blue-900">{counts[status]}</span>
            <span className="block text-xs font-semibold text-slate-500">{label}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-1.5 mb-5 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
              filter === f.value ? 'bg-blue-600 text-white shadow-sm' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            {f.label} ({counts[f.value]})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-blue-200 p-10 text-center">
          <span className="mx-auto inline-flex w-14 h-14 rounded-full bg-blue-50 items-center justify-center">
            <Inbox className="w-7 h-7 text-blue-400" />
          </span>
          <h2 className="mt-4 font-bold text-blue-900">No applications here yet</h2>
          <p className="mt-1 text-sm text-slate-500 max-w-xs mx-auto">
            {apps.length === 0
              ? 'Submit your first identity document to start the verification process.'
              : 'No applications match this filter.'}
          </p>
          {apps.length === 0 && (
            <button
              onClick={() => onNavigate('upload')}
              className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
            >
              <Upload className="w-5 h-5" />
              Submit your ID
            </button>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((app) => (
            <li key={app.id}>
              <button
                onClick={() => setSelected(app)}
                className="w-full text-left bg-white rounded-2xl border border-blue-100 p-5 hover:border-blue-300 hover:shadow-md transition-all active:scale-[.99]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <FileText className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span className="font-bold text-blue-900 text-sm">{documentTypeLabel(app.documentType)}</span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-slate-500">{app.referenceNumber}</p>
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      {app.demoRecord && <DemoRecordBadge />}
                      <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                        {app.targetProgram}
                      </span>
                      {app.nin && (
                        <span className="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          NIN {app.nin}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <StatusBadge status={app.status} />
                    <span className="text-[11px] text-slate-400">{formatDate(app.submittedAt)}</span>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 px-4 py-4 text-xs text-blue-800 leading-relaxed">
        <Info className="w-5 h-5 flex-shrink-0 text-blue-500" />
        All statuses in this demo are simulated with dummy data. No real verification is performed and no
        documents or NIN numbers are stored.
      </div>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title="Application details">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} size="md" />
              <span className="font-mono text-sm font-bold text-blue-900">{selected.referenceNumber}</span>
            </div>

            {selected.demoRecord && <DemoRecordBadge size="md" />}

            {selected.imageDataUrl && (
              <div className="rounded-xl overflow-hidden border border-blue-100 bg-blue-50">
                <img src={selected.imageDataUrl} alt="Submitted document" className="w-full max-h-72 object-contain" />
              </div>
            )}

            <dl className="rounded-xl border border-blue-100 divide-y divide-blue-50 text-sm">
              <DetailRow label="Document">{documentTypeLabel(selected.documentType)}</DetailRow>
              <DetailRow label="Program">{selected.targetProgram}</DetailRow>
              {selected.nin && <DetailRow label="NIN">{selected.nin}</DetailRow>}
              <DetailRow label="Submitted">{formatDate(selected.submittedAt)}</DetailRow>
              <DetailRow label="Reviewed">{selected.reviewedAt ? formatDate(selected.reviewedAt) : 'Not yet'}</DetailRow>
            </dl>

            {selected.status === 'pending' && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
                <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                Your document is in the simulated review queue. Status updates will appear here.
              </div>
            )}
            {selected.status === 'rejected' && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {selected.rejectionReason ?? 'The document could not be verified in the simulated check.'}{' '}
                Submit a new application with a clearer photo.
              </div>
            )}
            {selected.status === 'approved' && (
              <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                Verified. Your {selected.targetProgram} application can proceed.
              </div>
            )}

            <button
              onClick={() => {
                setSelected(null);
                onNavigate('upload');
              }}
              className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
            >
              Submit another document
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <dt className="text-slate-500 flex-shrink-0">{label}</dt>
      <dd className="font-semibold text-blue-900 text-right">{children}</dd>
    </div>
  );
}
