import { fileUrl } from '../../api/http';
import Card, { CardTitle } from '../ui/Card';
import Icon from '../ui/Icon';

export default function LessonDocuments({ documents }) {
  return (
    <Card>
      <CardTitle>Documents</CardTitle>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {documents.map((document) => (
          <li key={document.docId}>
            <a
              href={fileUrl(document.fileURL)}
              target="_blank"
              rel="noreferrer"
              className="flex h-full items-center gap-3 rounded-lg border border-border bg-surface-raised p-3 text-sm font-medium text-text-dark hover:border-primary"
            >
              <Icon name="file" className="h-5 w-5 shrink-0 text-primary" />
              <span className="min-w-0 break-words">{document.fileName}</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
