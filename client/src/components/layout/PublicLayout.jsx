import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AuroraBackground } from '../ui/AuroraBackground';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function PublicLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <AuroraBackground />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
