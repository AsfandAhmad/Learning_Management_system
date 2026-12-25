import { NavLink } from 'react-router-dom';
import Icon from '../ui/Icon';

export default function SidebarNav({ items, onNavigate }) {
  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {items.map(({ to, label, icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium transition-colors focus-visible:outline-white ${
                  isActive ? 'bg-white text-primary' : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon name={icon} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
