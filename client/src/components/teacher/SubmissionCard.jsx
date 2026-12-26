import { useState } from 'react';
import { getErrorMessage, saveFile } from '../../api/http';
import { assignmentsAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { formatDateTime } from '../../utils/format';
import Initials from './Initials';

function DownloadButton({ submission }) {
  const toast = useToast();
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    setDownloading(true);
    try {
      const response = await assignmentsAPI.getSubmissionFile(submission.SubmissionID);
      const extension = submission.FileURL.match(/\.\w+$/)?.[0] ?? '';
      saveFile(response, `${submission.FullName}${extension}`);
    } catch (error) {
      // The body of a failed blob request is a Blob too, so it holds no readable message.
      toast.error(
        error.response?.status === 404 ? 'The file is no longer on the server' : getErrorMessage(error, 'Download failed')
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" icon="download" loading={downloading} onClick={download}>
      Download file
    </Button>
  );
}

function SubmittedLink({ url }) {
  const isWebLink = /^https?:\/\//i.test(url);
  if (!isWebLink) return <p className="break-all text-text-dark">{url}</p>;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="break-all rounded text-primary hover:underline">
      {url}
    </a>
  );
}

export default function SubmissionCard({ submission, maxMarks, onGrade }) {
  const { FullName, Email, SubmissionText, SubmissionLink, FileURL, MarksObtained, Feedback } = submission;
  const isGraded = MarksObtained !== null;

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Initials name={FullName} />
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="break-words text-lg font-semibold text-text-dark">{FullName}</h2>
          <p className="break-words text-sm text-text-muted">{Email}</p>
          <p className="text-sm text-text-muted">
            Submitted {formatDateTime(submission.SubmittedAt)}
            {submission.AttemptNumber > 1 && `, attempt ${submission.AttemptNumber}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {Boolean(submission.IsLate) && (
            <Badge variant="danger" size="sm">
              Late
            </Badge>
          )}
          <Badge variant={isGraded ? 'success' : 'warning'} size="sm">
            {isGraded ? `${MarksObtained}${maxMarks === null ? '' : ` / ${maxMarks}`}` : 'Not graded'}
          </Badge>
        </div>
      </div>

      <div className="my-4 space-y-3">
        {SubmissionText && (
          <p className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-surface-input p-4 text-text-dark">
            {SubmissionText}
          </p>
        )}
        {SubmissionLink && <SubmittedLink url={SubmissionLink} />}
        {FileURL && <DownloadButton submission={submission} />}
      </div>

      {Feedback && (
        <div className="mb-4 rounded-lg border-l-4 border-primary bg-primary-light p-4 text-sm">
          <p className="font-semibold text-text-dark">Your feedback</p>
          <p className="whitespace-pre-wrap break-words text-text-dark">{Feedback}</p>
        </div>
      )}
      <Button
        variant={isGraded ? 'secondary' : 'primary'}
        size="sm"
        onClick={onGrade}
        aria-label={`${isGraded ? 'Change grade' : 'Grade submission'} for ${FullName}`}
      >
        {isGraded ? 'Change grade' : 'Grade submission'}
      </Button>
    </Card>
  );
}
