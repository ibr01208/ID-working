import { useCallback, useEffect, useState } from 'react';
import { Nav } from '@/components/Nav';
import { BottomNav } from '@/components/BottomNav';
import { HomePage } from '@/pages/HomePage';
import { AuthPage } from '@/pages/AuthPage';
import { UploadPage } from '@/pages/UploadPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { getUsers, getSessionUserId, setSessionUserId } from '@/lib/storage';
import type { StoredUser } from '@/types';

export type Route = 'home' | 'auth' | 'upload' | 'dashboard' | 'profile';

export default function App() {
  const [route, setRoute] = useState<Route>('home');
  const [user, setUser] = useState<StoredUser | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const bumpApplications = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    const sessionId = getSessionUserId();
    if (!sessionId) return;
    const found = getUsers().find((u) => u.id === sessionId);
    if (found) setUser(found);
    else setSessionUserId(null);
  }, []);

  const navigate = useCallback((r: Route) => {
    setRoute(r);
    if (r === 'dashboard') bumpApplications();
    window.scrollTo({ top: 0 });
  }, [bumpApplications]);

  const handleSignedIn = (u: StoredUser) => {
    setUser(u);
    navigate('dashboard');
  };

  const handleSignOut = () => {
    setSessionUserId(null);
    setUser(null);
    navigate('home');
  };

  const requireUser = (r: Route) => {
    if (!user) {
      navigate('auth');
      return;
    }
    navigate(r);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Nav
        route={route}
        onNavigate={(r) => {
          if (r === 'auth' && user) return;
          if (r !== 'home' && r !== 'auth') return requireUser(r);
          navigate(r);
        }}
        signedIn={user !== null}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {route === 'home' && <HomePage onNavigate={(r) => (r === 'home' ? navigate(r) : requireUser(r))} signedIn={user !== null} />}
        {route === 'auth' && (
          <AuthPage
            onSignedIn={handleSignedIn}
            onNavigate={navigate}
          />
        )}
        {route === 'upload' && user && (
          <UploadPage user={user} onNavigate={navigate} onApplicationAdded={bumpApplications} />
        )}
        {route === 'dashboard' && user && (
          <DashboardPage user={user} onNavigate={navigate} refreshKey={refreshKey} />
        )}
        {route === 'profile' && user && (
          <ProfilePage user={user} onUpdateUser={setUser} onSignOut={handleSignOut} refreshKey={refreshKey} />
        )}
      </main>

      {user && <BottomNav route={route} onNavigate={(r) => (r === 'home' ? navigate(r) : requireUser(r))} />}
    </div>
  );
}
