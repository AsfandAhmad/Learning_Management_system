import { Link } from 'react-router-dom';
import Logo from './layout/Logo';

const GROUPS = [
  {
    title: 'Learn',
    links: [
      { to: '/courses', label: 'Courses' },
      { to: '/student/register', label: 'Create an account' },
      { to: '/student/login', label: 'Student log in' },
    ],
  },
  {
    title: 'Teach',
    links: [
      { to: '/instructor/register', label: 'Apply to teach' },
      { to: '/instructor/login', label: 'Instructor log in' },
    ],
  },
  {
    title: 'NexLern',
    links: [
      { to: '/about', label: 'About' },
      { to: '/privacy', label: 'Privacy' },
      { to: '/terms', label: 'Terms' },
      { to: '/admin/login', label: 'Admin' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-primary bg-surface-card">
      {/* The bottom padding keeps the last line clear of the help button. */}
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:pb-10">
        <div className="grid gap-10 md:grid-cols-[1.5fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-text-muted">
              Courses with lessons, quizzes and assignments, taught by approved instructors.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {GROUPS.map(({ title, links }) => (
              <div key={title}>
                <h2 className="font-semibold text-text-dark">{title}</h2>
                <ul className="mt-3 space-y-2">
                  {links.map(({ to, label }) => (
                    <li key={to}>
                      <Link to={to} className="rounded text-sm text-text-muted hover:text-link hover:underline">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="mt-10 border-t border-border pt-6 text-sm text-text-muted">
          © {new Date().getFullYear()} NexLern. Learn Next. Grow Always.
        </p>
      </div>
    </footer>
  );
}
