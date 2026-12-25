import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../context/authPaths';
import Icon from './ui/Icon';
import Logo from './layout/Logo';

const LINK = 'rounded px-2 py-2 font-medium text-white/85 hover:text-white focus-visible:outline-white';
const CTA = 'rounded-lg border-2 border-white px-4 py-2 text-center font-semibold transition-colors focus-visible:outline-white';
const SOLID = `${CTA} bg-white text-primary hover:bg-primary-light`;
const OUTLINE = `${CTA} text-white hover:bg-white/10`;

const navLinkClass = ({ isActive }) => `${LINK} ${isActive ? 'text-white underline underline-offset-8' : ''}`;

export default function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-primary to-black shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 py-3 sm:px-6">
        <Logo />
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          aria-label="Menu"
          className="rounded p-1 text-white focus-visible:outline-white md:hidden"
        >
          <Icon name={isMenuOpen ? 'close' : 'menu'} className="h-6 w-6" />
        </button>
        <nav
          id="site-menu"
          aria-label="Main"
          onClick={() => setIsMenuOpen(false)}
          className={`${isMenuOpen ? 'flex' : 'hidden'} w-full flex-col gap-3 pb-2 pt-4 md:flex md:w-auto md:flex-row md:items-center md:p-0`}
        >
          <NavLink to="/courses" className={navLinkClass}>
            Courses
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          {user ? (
            <>
              <button type="button" onClick={logout} className={`${LINK} text-left`}>
                Log out
              </button>
              <Link to={dashboardPath(user.role)} className={SOLID}>
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <NavLink to="/instructor/login" className={navLinkClass}>
                For instructors
              </NavLink>
              <Link to="/student/register" className={OUTLINE}>
                Sign up
              </Link>
              <Link to="/student/login" className={SOLID}>
                Log in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
