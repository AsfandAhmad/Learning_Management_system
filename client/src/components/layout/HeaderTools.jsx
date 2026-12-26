import { useTourReplay } from '../tour/tourContext';
import useTheme from '../../hooks/useTheme';
import Icon from '../ui/Icon';

const TOOL =
  'flex h-10 items-center justify-center gap-2 rounded-lg px-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-primary-light hover:text-text-dark';

/** The tour and theme buttons shown at the top of every page. */
export default function HeaderTools() {
  const { theme, toggleTheme } = useTheme();
  const replayTour = useTourReplay();
  const nextTheme = theme === 'dark' ? 'Light' : 'Dark';

  return (
    <div className="flex items-center">
      {replayTour && (
        <button type="button" onClick={replayTour} aria-label="Show the tour of this page" title="Show the tour of this page" className={TOOL}>
          <span
            aria-hidden="true"
            className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-current text-sm font-bold"
          >
            ?
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`${nextTheme} mode`}
        title={`Switch to ${nextTheme.toLowerCase()} mode`}
        className={TOOL}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        <span className="hidden xl:inline">{nextTheme} mode</span>
      </button>
    </div>
  );
}
