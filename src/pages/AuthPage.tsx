import { useState } from 'react';
import { Mail, Lock, User as UserIcon, Phone, Globe, AlertCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { getUsers, saveUsers, setSessionUserId } from '@/lib/storage';
import { createDemoData } from '@/lib/id';
import { saveApplications, getApplications } from '@/lib/storage';
import type { Route } from '@/App';
import type { StoredUser } from '@/types';

type Mode = 'login' | 'register';

interface AuthPageProps {
  onSignedIn: (user: StoredUser) => void;
  onNavigate: (route: Route) => void;
}

const COUNTRIES = [
  { value: 'Nigeria', needsNin: true },
  { value: 'Ghana', needsNin: false },
  { value: 'Kenya', needsNin: false },
  { value: 'South Africa', needsNin: false },
  { value: 'Other', needsNin: false },
];

export function AuthPage({ onSignedIn, onNavigate }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
  };

  const validate = (): string | null => {
    if (mode === 'register') {
      if (fullName.trim().length < 2) return 'Please enter your full name.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email address.';
      if (phone.trim().length < 7) return 'Please enter a valid phone number.';
      if (password.length < 6) return 'Password must be at least 6 characters.';
      if (password !== confirm) return 'Passwords do not match.';
      const exists = getUsers().some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (exists) return 'An account with this email already exists. Try signing in.';
      return null;
    }
    if (!email.trim()) return 'Please enter your email address.';
    if (!password) return 'Please enter your password.';
    return null;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setBusy(true);

    // Simulated auth: small delay so the flow feels real. Data stays in this browser only.
    window.setTimeout(() => {
      const users = getUsers();
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === 'register') {
        const user: StoredUser = {
          id: `u-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          fullName: fullName.trim(),
          email: normalizedEmail,
          password,
          phone: phone.trim(),
          country,
          createdAt: new Date().toISOString(),
        };
        saveUsers([...users, user]);
        const withDemo = [...getApplications(), ...createDemoData(user.id)];
        saveApplications(withDemo);
        setSessionUserId(user.id);
        setBusy(false);
        onSignedIn(user);
        return;
      }

      const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!user || user.password !== password) {
        setBusy(false);
        setError('Email or password is incorrect. New here? Create a demo account.');
        return;
      }
      setSessionUserId(user.id);
      setBusy(false);
      onSignedIn(user);
    }, 600);
  };

  const fillDemo = () => {
    setMode('login');
    setEmail('demo@idworking.app');
    setPassword('demo123');
    setError(null);
  };

  const loginWithDemo = () => {
    const users = getUsers();
    let demo = users.find((u) => u.email === 'demo@idworking.app');
    if (!demo) {
      demo = {
        id: 'u-demo',
        fullName: 'Demo Applicant',
        email: 'demo@idworking.app',
        password: 'demo123',
        phone: '+234 800 000 0000',
        country: 'Nigeria',
        createdAt: new Date().toISOString(),
      };
      saveUsers([...users, demo]);
      saveApplications([...getApplications(), ...createDemoData(demo.id)]);
    }
    setSessionUserId(demo.id);
    onSignedIn(demo);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="flex justify-center">
            <LogoMark size="lg" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-blue-900 tracking-tight">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-1 text-sm text-blue-600">
            {mode === 'login'
              ? 'Sign in to track your verification status.'
              : 'Register to submit your identity document.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 shadow-lg shadow-blue-900/5 p-6">
          <div className="grid grid-cols-2 gap-1 p-1 bg-blue-50 rounded-xl mb-6">
            {(['login', 'register'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`py-2.5 rounded-lg text-sm font-bold transition-all ${
                  mode === m ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-700 hover:text-blue-900'
                }`}
              >
                {m === 'login' ? 'Sign in' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <Field label="Full name" icon={UserIcon}>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Adaeze Okonkwo"
                  autoComplete="name"
                  className="w-full bg-transparent outline-none text-blue-900 placeholder:text-slate-400"
                />
              </Field>
            )}

            <Field label="Email address" icon={Mail}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
                className="w-full bg-transparent outline-none text-blue-900 placeholder:text-slate-400"
              />
            </Field>

            {mode === 'register' && (
              <>
                <Field label="Phone number" icon={Phone}>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    autoComplete="tel"
                    inputMode="tel"
                    className="w-full bg-transparent outline-none text-blue-900 placeholder:text-slate-400"
                  />
                </Field>

                <Field label="Country" icon={Globe}>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-transparent outline-none text-blue-900"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.value}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            <Field label="Password" icon={Lock}>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="w-full bg-transparent outline-none text-blue-900 placeholder:text-slate-400"
              />
            </Field>

            {mode === 'register' && (
              <Field label="Confirm password" icon={Lock}>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  className="w-full bg-transparent outline-none text-blue-900 placeholder:text-slate-400"
                />
              </Field>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all disabled:opacity-60 disabled:active:scale-100"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-blue-100">
            <button
              onClick={loginWithDemo}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-50 text-blue-700 font-semibold border border-blue-200 hover:bg-blue-100 active:scale-[.98] transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              Continue with demo account
            </button>
            <p className="mt-2 text-center text-xs text-slate-500">
              Instant access with sample applications — nothing real is stored.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          {mode === 'login' ? (
            <>
              New to ID WORKING?{' '}
              <button onClick={() => switchMode('register')} className="font-bold text-blue-600 hover:underline">
                Create an account
              </button>
            </>
          ) : (
            <>
              Already registered?{' '}
              <button onClick={() => switchMode('login')} className="font-bold text-blue-600 hover:underline">
                Sign in
              </button>
            </>
          )}
        </p>
        <button onClick={() => onNavigate('home')} className="mt-2 w-full text-center text-xs text-blue-400 hover:text-blue-600 hover:underline">
          Back to home
        </button>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }: { label: string; icon: typeof Mail; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-blue-900 mb-1.5">{label}</span>
      <span className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
        <Icon className="w-4.5 h-4.5 w-5 h-5 text-blue-400 flex-shrink-0" />
        {children}
      </span>
    </label>
  );
}
