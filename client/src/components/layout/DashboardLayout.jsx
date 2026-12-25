import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardPath } from '../../context/authPaths';
import Icon from '../ui/Icon';
import Logo from './Logo';
import MobileDrawer from './MobileDrawer';
import PageOutlet from './PageOutlet';
import SidebarNav from './SidebarNav';
import SkipLink from './SkipLink';
import UserMenu from './UserMenu';
import { NAVIGATION } from './navigation';

export default function DashboardLayout() {
  const { user } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const closeDrawer = () => setIsDrawerOpen(false);

  const sidebar = (
    <>
      <div className="flex h-16 shrink-0 items-center px-6" onClick={closeDrawer}>
        <Logo to={dashboardPath(user.role)} />
      </div>
      <SidebarNav items={NAVIGATION[user.role]} onNavigate={closeDrawer} />
    </>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <SkipLink />
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-primary lg:flex">{sidebar}</aside>
      {isDrawerOpen && <MobileDrawer onClose={closeDrawer}>{sidebar}</MobileDrawer>}

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface-card px-4 sm:px-6 lg:justify-end">
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open menu"
          className="rounded p-1 text-text-dark lg:hidden"
        >
          <Icon name="menu" className="h-6 w-6" />
        </button>
        <UserMenu />
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 focus:outline-none sm:px-6 lg:py-8">
        <PageOutlet />
      </main>
    </div>
  );
}
