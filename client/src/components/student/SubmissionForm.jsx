import { useState } from 'react';
import { assignmentsAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';

const MAX_FILE_MB = 25;
const FILE_TYPES = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'txt', 'jpg', 'jpeg', 'png', 'webp'];
const ACCEPT = FILE_TYPES.map((type) => `.${type}`).join(',');

function validateFile(file) {
  if (!file) return 'Choose a file to submit.';
  if (!FILE_TYPES.includes(file.name.split('.').pop().toLowerCase())) return 'This file type is not accepted.';
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `The file must be smaller than ${MAX_FILE_MB} MB.`;
  return '';
}

const validateText = (text) => (text.trim() ? '' : 'Write your answer before submitting.');

function validateLink(link) {
  if (!link.trim()) return 'Enter the link to your work.';
  return /^https?:\/\//i.test(link.trim()) && URL.canParse(link.trim())
    ? ''
    : 'Enter a full address starting with http:// or https://';
}

function toFormData(file) {
  const data = new FormData();
  data.append('submission', file);
  return data;
}

// One entry per Assignment.SubmissionType.
const FORMATS = {
  FileUpload: { initial: () => null, validate: validateFile, toPayload: toFormData },
  Text: {
    initial: (submission) => submission?.SubmissionText ?? '',
    validate: validateText,
    toPayload: (text) => ({ SubmissionText: text.trim() }),
  },
  Link: {
    initial: (submission) => submission?.SubmissionLink ?? '',
    validate: validateLink,
    toPayload: (link) => ({ SubmissionLink: link.trim() }),
  },
};

export default function SubmissionForm({ assignment, onSubmitted, onCancel }) {
  const { AssignmentID, Submission } = assignment;
  // The server takes text for assignments saved without a type.
  const type = assignment.SubmissionType ?? 'Text';
  const format = FORMATS[type];

  const [value, setValue] = useState(() => format.initial(Submission));
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const change = (next) => {
    setValue(next);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = format.validate(value);
    setError(problem);
    if (problem) return;

    setIsSubmitting(true);
    try {
      await assignmentsAPI.submitAssignment(AssignmentID, format.toPayload(value));
      onSubmitted();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit the assignment.'));
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {type === 'FileUpload' && (
        <Input
          type="file"
          label="File"
          required
          accept={ACCEPT}
          onChange={(event) => change(event.target.files[0] ?? null)}
          error={error}
          hint={`PDF, Office, image, text or ZIP file, up to ${MAX_FILE_MB} MB.`}
        />
      )}
      {type === 'Text' && (
        <Textarea
          label="Your answer"
          required
          rows={10}
          value={value}
          onChange={(event) => change(event.target.value)}
          error={error}
        />
      )}
      {type === 'Link' && (
        <Input
          type="url"
          label="Link to your work"
          required
          maxLength={255}
          placeholder="https://"
          value={value}
          onChange={(event) => change(event.target.value)}
          error={error}
        />
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={isSubmitting}>
          {Submission ? 'Replace submission' : 'Submit assignment'}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
