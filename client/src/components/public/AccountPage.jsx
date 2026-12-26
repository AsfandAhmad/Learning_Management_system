import useDocumentTitle from '../../hooks/useDocumentTitle';
import Dragon from '../art/Dragon';
import Icon from '../ui/Icon';

const ROLES = {
  student: {
    heading: 'Learn at your own pace',
    points: [
      ['video', 'Video, reading and file lessons'],
      ['question', 'Quizzes with instant results'],
      ['chart', 'Progress you can see'],
    ],
  },
  instructor: {
    heading: 'Share what you know',
    points: [
      ['layers', 'Build courses from sections and lessons'],
      ['clipboard', 'Grade work and leave feedback'],
      ['award', 'Issue certificates to students who finish'],
    ],
  },
  admin: {
    heading: 'Look after the site',
    points: [
      ['users', 'Review instructor applications'],
      ['user', 'Manage students and instructors'],
      ['book', 'Oversee every course'],
    ],
  },
};

/** Login and registration pages: the form, with what the role offers beside it on wide screens. */
export default function AccountPage({ role, title, subtitle, children }) {
  const { heading, points } = ROLES[role];
  useDocumentTitle(title);

  return (
    <div data-backdrop="open" className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6 sm:py-16 lg:max-w-5xl">
      <div className="glass overflow-clip rounded-2xl lg:grid lg:grid-cols-[1fr_1.15fr]">
        <aside
          aria-label="About this account"
          className="hidden border-r border-border bg-linear-to-b from-primary-light to-surface-card p-10 lg:block"
        >
          {/* Stays in view beside the long instructor form. */}
          <div className="sticky top-28 flex flex-col items-center">
            <Dragon pose="rest" size={260} />
            <div className="mt-8 w-full max-w-xs">
              <h2 className="text-2xl font-bold text-text-dark">{heading}</h2>
              <ul className="mt-5 space-y-4">
                {points.map(([icon, text]) => (
                  <li key={text} className="flex items-start gap-3 text-text-dark">
                    <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-link" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>
        <div className="p-5 sm:p-10">
          <div className="mb-8">
            <h1 className="text-glow text-3xl font-extrabold tracking-tight text-text-dark sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 text-text-muted">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
