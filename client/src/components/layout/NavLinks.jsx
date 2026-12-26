import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';

const LINK = 'flex items-center rounded-lg border font-medium transition-colors';
const ACTIVE = 'border-primary bg-primary-light text-link';
const INACTIVE = 'border-transparent text-text-muted hover:bg-primary-light hover:text-text-dark';

/** A role's navigation: a row for the top bar, or a list with larger targets when `vertical`. */
export default function NavLinks({ items, vertical = false, onNavigate }) {
  const linkClass = vertical ? 'gap-3 px-3 py-3' : 'gap-2 whitespace-nowrap px-3 py-2 text-sm';

  return (
    <nav aria-label="Main" data-tour="main-nav" className={vertical ? 'flex-1 overflow-y-auto p-3' : ''}>
      <ul className={vertical ? 'space-y-1' : 'flex items-center gap-1'}>
        {items.map(({ to, label, icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              onClick={onNavigate}
              className={({ isActive }) => `${LINK} ${linkClass} ${isActive ? ACTIVE : INACTIVE}`}
            >
              <Icon name={icon} className={vertical ? 'h-5 w-5' : 'hidden h-4 w-4 xl:block'} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
