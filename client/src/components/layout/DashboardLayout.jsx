import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardPath } from '../../context/authPaths';
import Icon from '../ui/Icon';
import HeaderTools from './HeaderTools';
import HelpChat from './HelpChat';
import Logo from './Logo';
import MobileDrawer from './MobileDrawer';
import NavLinks from './NavLinks';
import PageOutlet from './PageOutlet';
import SkipLink from './SkipLink';
import UserMenu from './UserMenu';
import { NAVIGATION } from './navigation';

export default function DashboardLayout() {
  const { user } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const closeDrawer = () => setIsDrawerOpen(false);
  const items = NAVIGATION[user.role];
  const home = dashboardPath(user.role);

  return (
    <div className="min-h-screen">
      <SkipLink />
      <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open menu"
            data-tour="main-nav"
            className="rounded-lg p-1.5 text-text-dark hover:bg-primary-light lg:hidden"
          >
            <Icon name="menu" className="h-6 w-6" />
          </button>
          <Logo to={home} />
          <div className="ml-3 hidden lg:block">
            <NavLinks items={items} />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <HeaderTools />
            <UserMenu />
          </div>
        </div>
      </header>
      {isDrawerOpen && (
        <MobileDrawer onClose={closeDrawer} header={<Logo to={home} onClick={closeDrawer} />}>
          <NavLinks items={items} vertical onNavigate={closeDrawer} />
        </MobileDrawer>
      )}

      <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 pb-24 pt-6 focus:outline-none sm:px-6 lg:pt-8">
        <PageOutlet />
      </main>
      <HelpChat />
    </div>
  );
}
