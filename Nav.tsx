import { useState } from 'react';
import { Home, Upload, LayoutDashboard, User, Menu, X, LogOut } from 'lucide-react';
import { Logo } from '@/components/Logo';
import type { Route } from '@/App';

interface NavProps {
  route: Route;
  onNavigate: (route: Route) => void;
  signedIn: boolean;
  onSignOut: () => void;
}

const links: { route: Route; label: string; icon: typeof Home }[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'upload', label: 'Submit ID', icon: Upload },
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'profile', label: 'Profile', icon: User },
];

export function Nav({ route, onNavigate, signedIn, onSignOut }: NavProps) {
  const [open, setOpen] = useState(false);

  const go = (r: Route) => {
    setOpen(false);
    onNavigate(r);
  };

  const visibleLinks = signedIn ? links : links.filter((l) => l.route === 'home');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-blue-100">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <button onClick={() => go('home')} className="focus:outline-none" aria-label="ID WORKING home">
          <Logo />
        </button>

        <nav className="hidden sm:flex items-center gap-1">
          {signedIn &&
            links.slice(1).map(({ route: r, label, icon: Icon }) => (
              <button
                key={r}
                onClick={() => go(r)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  route === r ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30' : 'text-blue-900 hover:bg-blue-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          {signedIn ? (
            <button
              onClick={onSignOut}
              className="ml-2 flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          ) : (
            <button
              onClick={() => go('auth')}
              className="ml-2 px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold shadow-sm shadow-blue-600/30 hover:bg-blue-700 transition-colors"
            >
              Sign in
            </button>
          )}
        </nav>

        <button
          className="sm:hidden p-2 -mr-2 text-blue-900 rounded-lg hover:bg-blue-50 transition-colors"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="sm:hidden border-t border-blue-100 bg-white px-4 pb-4 pt-2 space-y-1">
          {(signedIn ? links : [{ route: 'home' as Route, label: 'Home', icon: Home }]).map(({ route: r, label, icon: Icon }) => (
            <button
              key={r}
              onClick={() => go(r)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                route === r ? 'bg-blue-600 text-white' : 'text-blue-900 hover:bg-blue-50 active:bg-blue-100'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
          {signedIn ? (
            <button
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 active:bg-red-100 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign out
            </button>
          ) : (
            <button
              onClick={() => go('auth')}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold active:bg-blue-700 transition-colors"
            >
              Sign in / Create account
            </button>
          )}
        </div>
      )}
    </header>
  );
}
