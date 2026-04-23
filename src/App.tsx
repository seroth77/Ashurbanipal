import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NavBar } from './components/layout/NavBar';
import { SideNav } from './components/layout/SideNav';
import { MobileDrawer } from './components/layout/MobileDrawer';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { PlaysPage } from './pages/PlaysPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './features/auth/LoginPage';
import { useAuth } from './hooks/useAuth';
import { useMobileNav } from './hooks/useMobileNav';
import { PlaySessionsProvider } from './context/PlaySessionsContext';

function AppShell() {
  const { user, loading } = useAuth();
  const mobileNav = useMobileNav();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-[var(--color-muted)] text-sm">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[var(--color-bg)]">
      <NavBar onMenuToggle={user ? mobileNav.toggle : undefined} />

      <div className="flex flex-1 overflow-hidden">
        {user && <SideNav />}
        {user && (
          <MobileDrawer isOpen={mobileNav.isOpen} onClose={mobileNav.close}>
            <SideNav inDrawer onClose={mobileNav.close} />
          </MobileDrawer>
        )}

        <main className="flex-1 overflow-y-auto bg-[var(--color-bg)]">
          <PlaySessionsProvider>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/plays" element={<PlaysPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </PlaySessionsProvider>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
