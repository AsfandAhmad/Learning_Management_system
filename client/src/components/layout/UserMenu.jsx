import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Icon from '../ui/Icon';
import { PROFILE_PATHS } from './navigation';

const ITEM = 'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-text-dark hover:bg-primary-light';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const name = user.fullName || user.email;
  const profilePath = PROFILE_PATHS[user.role];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!container.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && isOpen) {
      setIsOpen(false);
      trigger.current.focus();
    }
  };

  const handleBlur = (event) => {
    if (event.relatedTarget && !container.current.contains(event.relatedTarget)) setIsOpen(false);
  };

  return (
    <div ref={container} className="relative" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={`Account menu for ${name}`}
        className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-primary-light"
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-semibold uppercase text-white"
        >
          {name.charAt(0)}
        </span>
        <span className="hidden max-w-48 truncate text-sm font-medium text-text-dark sm:block">{name}</span>
        <Icon name="chevron-down" className="h-4 w-4 text-text-muted" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-lg border border-border bg-surface-card shadow-lg">
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-semibold text-text-dark">{name}</p>
            <p className="truncate text-xs text-text-muted">{user.email}</p>
          </div>
          {profilePath && (
            <Link to={profilePath} onClick={() => setIsOpen(false)} className={ITEM}>
              <Icon name="user" />
              Profile
            </Link>
          )}
          <button type="button" onClick={logout} className={ITEM}>
            <Icon name="logout" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
