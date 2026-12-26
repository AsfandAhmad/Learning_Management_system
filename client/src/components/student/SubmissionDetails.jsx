import { useState } from 'react';
import { assignmentsAPI } from '../../api/services';
import { getErrorMessage, saveFile } from '../../api/http';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import { formatDateTime } from '../../utils/format';

function DownloadButton({ submission }) {
  const toast = useToast();
  const [isDownloading, setIsDownloading] = useState(false);

  const download = async () => {
    setIsDownloading(true);
    try {
      const response = await assignmentsAPI.getSubmissionFile(submission.SubmissionID);
      const extension = submission.FileURL.match(/\.\w+$/)?.[0] ?? '';
      saveFile(response, `assignment-${submission.AssignmentID}-submission${extension}`);
    } catch (error) {
      // The body of a failed blob request is a Blob, so the server's message cannot be read from it.
      toast.error(getErrorMessage(error, 'Could not download the file.'));
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" icon="download" onClick={download} loading={isDownloading}>
      Download your file
    </Button>
  );
}

export default function SubmissionDetails({ submission }) {
  const { SubmittedAt, FileURL, SubmissionText, SubmissionLink } = submission;

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-muted">Submitted {formatDateTime(SubmittedAt)}</p>
      {SubmissionText && (
        <p className="whitespace-pre-wrap break-words rounded-lg border border-border bg-surface-raised p-4 text-text-dark">{SubmissionText}</p>
      )}
      {SubmissionLink && (
        <a
          href={SubmissionLink}
          target="_blank"
          rel="noreferrer"
          className="block break-all rounded font-medium text-primary hover:underline"
        >
          {SubmissionLink}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      {FileURL && <DownloadButton submission={submission} />}
    </div>
  );
}
