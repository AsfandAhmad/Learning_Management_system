import Icon from '../ui/Icon';
import { VIDEO_SOURCES } from './lessonDraft';

/** A lesson has one video at most, so the ways to add it are a choice. */
export default function VideoSourcePicker({ value, onChange }) {
  return (
    <fieldset className="mb-4">
      <legend className="mb-1.5 text-sm font-medium text-text-dark">Video</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {VIDEO_SOURCES.map((source) => (
          <label
            key={source.value}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-border-strong bg-surface-input px-3 py-2.5 text-sm font-semibold text-text-dark transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary-light has-checked:text-link has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
          >
            <input
              type="radio"
              name="videoSource"
              value={source.value}
              checked={value === source.value}
              onChange={() => onChange(source.value)}
              className="sr-only"
            />
            <Icon name={source.icon} className="h-4 w-4 shrink-0" />
            {source.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
