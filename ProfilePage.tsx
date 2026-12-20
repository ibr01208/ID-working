import { useMemo, useState } from 'react';
import { Mail, Phone, Globe, Calendar, ShieldCheck, KeyRound, Trash2, AlertTriangle, Check } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { Modal } from '@/components/Modal';
import { formatDate } from '@/lib/format';
import { getApplications, getUsers, saveUsers, saveApplications, setSessionUserId, getUserApplications } from '@/lib/storage';
import type { StoredUser } from '@/types';

interface ProfilePageProps {
  user: StoredUser;
  onUpdateUser: (user: StoredUser) => void;
  onSignOut: () => void;
  refreshKey: number;
}

export function ProfilePage({ user, onUpdateUser, onSignOut, refreshKey }: ProfilePageProps) {
  const [phone, setPhone] = useState(user.phone);
  const [country, setCountry] = useState(user.country);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const appCount = useMemo(
    () => getUserApplications(user.id).length,
    [user.id, refreshKey]
  );

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: StoredUser = { ...user, phone: phone.trim() || user.phone, country };
    const users = getUsers().map((u) => (u.id === user.id ? updated : u));
    saveUsers(users);
    onUpdateUser(updated);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const deleteAccount = () => {
    saveUsers(getUsers().filter((u) => u.id !== user.id));
    saveApplications(getApplications().filter((a) => a.userId !== user.id));
    setSessionUserId(null);
    setConfirmDelete(false);
    setDeleted(true);
    onSignOut();
  };

  const initials = user.fullName
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-900 tracking-tight">Profile</h1>
        <p className="mt-1.5 text-blue-600">Your account details and demo data controls.</p>
      </header>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-lg shadow-blue-900/5 p-6 sm:p-8 mb-6">
        <div className="flex items-center gap-4">
          <span className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white text-xl font-extrabold flex items-center justify-center shadow-md shadow-blue-500/30 flex-shrink-0">
            {initials || 'IW'}
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-blue-900 truncate">{user.fullName}</h2>
            <p className="text-sm text-slate-500 truncate">{user.email}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              <ShieldCheck className="w-3 h-3" />
              Demo account · {appCount} application{appCount === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <form onSubmit={save} className="mt-7 space-y-4">
          <InfoRow icon={Mail} label="Email address" value={user.email} />
          <InfoRow icon={Calendar} label="Member since" value={formatDate(user.createdAt)} />

          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-1.5">
              <Phone className="w-3.5 h-3.5" />
              Phone number
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              className="w-full rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-3 text-blue-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-1.5">
              <Globe className="w-3.5 h-3.5" />
              Country
            </span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-3 text-blue-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 transition-all"
            >
              {['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Other'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <span className="mt-1.5 block text-xs text-slate-500">
              Nigerian accounts see the NIN field when submitting a National ID.
            </span>
          </label>

          <button
            type="submit"
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all active:scale-[.98] ${
              saved
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                : 'bg-blue-600 text-white shadow-md shadow-blue-600/30 hover:bg-blue-700'
            }`}
          >
            {saved ? (
              <>
                <Check className="w-5 h-5" />
                Saved
              </>
            ) : (
              'Save changes'
            )}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-blue-100 shadow-lg shadow-blue-900/5 p-6 sm:p-8 mb-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex w-10 h-10 rounded-xl bg-blue-600/10 text-blue-700 items-center justify-center flex-shrink-0">
            <KeyRound className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-bold text-blue-900">About this demo</h3>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              ID WORKING is a demonstration application. Verification is simulated and uses dummy data only.
              It is not connected to NIMC or Meta Earth services, and no real NIN numbers or identity
              documents are stored — everything lives only in this browser.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex w-10 h-10 rounded-xl bg-red-100 text-red-600 items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5" />
          </span>
          <div className="flex-1">
            <h3 className="font-bold text-red-800">Delete demo account</h3>
            <p className="mt-1 text-sm text-red-700/90 leading-relaxed">
              Removes this demo account and its applications from this browser. Since everything is demo data,
              nothing real is lost.
            </p>
            <button
              onClick={() => setConfirmDelete(true)}
              className="mt-4 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold shadow-md shadow-red-600/30 hover:bg-red-700 active:scale-[.98] transition-all"
            >
              Delete account
            </button>
          </div>
        </div>
      </div>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete demo account?">
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            This clears {appCount} demo application{appCount === 1 ? '' : 's'} and the account profile from
            this browser.
          </div>
          <div className="flex gap-3">
            <button
              onClick={deleteAccount}
              className="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold shadow-md shadow-red-600/30 hover:bg-red-700 active:scale-[.98] transition-all"
            >
              Yes, delete
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-5 py-3 rounded-xl bg-white text-blue-700 font-bold border-2 border-blue-200 hover:bg-blue-50 active:scale-[.98] transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {deleted && (
        <p className="mt-4 text-center text-xs text-slate-400" aria-live="polite">
          Demo account removed.
        </p>
      )}

      <div className="mt-8 flex justify-center">
        <LogoMark size="sm" />
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex-1">
        <span className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-1.5">
          <Icon className="w-3.5 h-3.5" />
          {label}
        </span>
        <span className="block rounded-xl border border-blue-100 bg-blue-50/30 px-4 py-3 text-blue-900 font-medium">
          {value}
        </span>
      </span>
    </div>
  );
}
