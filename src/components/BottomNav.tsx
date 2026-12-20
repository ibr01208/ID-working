import { Home, Upload, LayoutDashboard, User } from 'lucide-react';
import type { Route } from '@/App';

interface BottomNavProps {
  route: Route;
  onNavigate: (route: Route) => void;
}

const items: { route: Route; label: string; icon: typeof Home }[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'upload', label: 'Submit', icon: Upload },
  { route: 'profile', label: 'Profile', icon: User },
];

/** Fixed thumb-friendly navigation bar for phones (hidden on larger screens). */
export function BottomNav({ route, onNavigate }: BottomNavProps) {
  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/97 backdrop-blur border-t border-blue-100 pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-4">
        {items.map(({ route: r, label, icon: Icon }) => {
          const active = route === r;
          return (
            <button
              key={r}
              onClick={() => onNavigate(r)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold transition-colors ${
                active ? 'text-blue-600' : 'text-slate-400 active:text-blue-600'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <span
                className={`flex items-center justify-center w-11 h-7 rounded-full transition-colors ${
                  active ? 'bg-blue-100' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
