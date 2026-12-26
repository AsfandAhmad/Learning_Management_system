import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../context/authPaths';
import Button from './ui/Button';
import Icon from './ui/Icon';
import HeaderTools from './layout/HeaderTools';
import Logo from './layout/Logo';

const LINK = 'rounded-lg px-3 py-2 text-left font-medium transition-colors hover:bg-primary-light hover:text-text-dark';

const navLinkClass = ({ isActive }) => `${LINK} ${isActive ? 'bg-primary-light text-link' : 'text-text-muted'}`;

export default function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 px-4 py-3 sm:px-6">
        <Logo />
        <div className="ml-auto flex items-center lg:order-last lg:ml-0">
          <HeaderTools />
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="site-menu"
            aria-label="Menu"
            data-tour="main-nav"
            className="rounded-lg p-1.5 text-text-dark hover:bg-primary-light lg:hidden"
          >
            <Icon name={isMenuOpen ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
        <nav
          id="site-menu"
          aria-label="Main"
          data-tour="main-nav"
          onClick={() => setIsMenuOpen(false)}
          className={`${isMenuOpen ? 'flex' : 'hidden'} w-full flex-col gap-2 pb-2 pt-4 lg:ml-auto lg:flex lg:w-auto lg:flex-row lg:items-center lg:p-0`}
        >
          <NavLink to="/courses" className={navLinkClass}>
            Courses
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          {user ? (
            <>
              <button type="button" onClick={logout} className={`${LINK} text-text-muted`}>
                Log out
              </button>
              <Button to={dashboardPath(user.role)}>Dashboard</Button>
            </>
          ) : (
            <>
              <NavLink to="/instructor/login" className={navLinkClass}>
                For instructors
              </NavLink>
              <Button to="/student/register" variant="outline">
                Sign up
              </Button>
              <Button to="/student/login">Log in</Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
