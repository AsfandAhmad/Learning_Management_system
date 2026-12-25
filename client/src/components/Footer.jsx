import { Link } from 'react-router-dom';
import Logo from './layout/Logo';

const LINKS = [
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/admin/login', label: 'Admin' },
];

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-primary to-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <Logo />
          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
              {LINKS.map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="rounded text-sm font-medium text-white/85 hover:text-white focus-visible:outline-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-6 border-t border-white/20 pt-6 text-center text-sm text-white/85">
          © {new Date().getFullYear()} NexLern. Learn Next. Grow Always.
        </p>
      </div>
    </footer>
  );
}
