import { fileUrl } from '../../api/http';
import Card, { CardTitle } from '../ui/Card';
import Icon from '../ui/Icon';

export default function LessonDocuments({ documents }) {
  return (
    <Card>
      <CardTitle>Documents</CardTitle>
      <ul className="mt-3 divide-y divide-border">
        {documents.map((document) => (
          <li key={document.docId}>
            <a
              href={fileUrl(document.fileURL)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded py-3 text-sm font-medium text-primary hover:underline"
            >
              <Icon name="file" className="h-5 w-5 shrink-0" />
              <span className="min-w-0 break-words">{document.fileName}</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
