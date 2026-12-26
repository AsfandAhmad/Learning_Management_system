import { fileUrl } from '../../api/http';
import IconTile from '../teacher/IconTile';
import { SOURCE_ICONS } from './contentSources';

/** The name of a lesson or document. Its file or link, if it has one, opens in a new tab. */
export default function ContentName({ item }) {
  const isDocument = item.Kind === 'document';
  const name = isDocument ? item.FileName : item.LessonTitle;

  return (
    <div className="flex items-start gap-3">
      <IconTile name={SOURCE_ICONS[item.Source]} />
      <div className="min-w-0">
        {item.URL ? (
          <a
            href={fileUrl(item.URL)}
            target="_blank"
            rel="noreferrer"
            className="break-words rounded font-semibold text-text-dark hover:text-link hover:underline"
          >
            {name}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <span className="break-words font-semibold">{name}</span>
        )}
        <span className="block break-words text-text-muted">
          {isDocument ? `File in ${item.LessonTitle}` : item.SectionTitle}
        </span>
      </div>
    </div>
  );
}
