import { useEffect, useState } from 'react';
import { getErrorMessage, saveFile } from '../../api/http';
import { adminAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';

const PDF = 'application/pdf';

// An error body arrives as a blob too, so the server's message cannot be read from it directly.
const cvErrorMessage = (error) =>
  error.response?.status === 404
    ? 'The CV file is no longer available.'
    : getErrorMessage(error, 'Could not load the CV.');

function PdfPreview({ blob, title }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  return url && <iframe src={url} title={title} className="h-[60vh] w-full rounded-lg border border-border" />;
}

/** The CV needs the login token, so it is fetched as a blob instead of being linked to. */
export default function CvModal({ teacher, fileName, onClose }) {
  const { data, loading, error, reload } = useAsync(
    () => adminAPI.getTeacherCVFile(teacher.TeacherID),
    [teacher.TeacherID]
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="xl"
      title={`CV: ${teacher.FullName}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Back to application
          </Button>
          <Button icon="download" disabled={!data} onClick={() => saveFile(data, fileName)}>
            Download
          </Button>
        </>
      }
    >
      {loading && <Spinner centered />}
      {error && <ErrorState message={cvErrorMessage(error)} onRetry={reload} />}
      {data?.data.type.startsWith(PDF) && <PdfPreview blob={data.data} title={`CV of ${teacher.FullName}`} />}
      {data && !data.data.type.startsWith(PDF) && (
        <p className="text-text-muted">
          {fileName} is a Word document, which the browser cannot show. Download it to read it.
        </p>
      )}
    </Modal>
  );
}
