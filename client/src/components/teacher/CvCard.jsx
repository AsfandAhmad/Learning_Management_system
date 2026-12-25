import { useState } from 'react';
import { getErrorMessage, saveFile } from '../../api/http';
import { teacherAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card, { CardHeader, CardTitle } from '../ui/Card';
import FileUpload from './FileUpload';
import { formatDate } from '../../utils/format';

/** `cv` is null when none has been uploaded. */
export default function CvCard({ cv, onChanged }) {
  const toast = useToast();
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    setDownloading(true);
    try {
      saveFile(await teacherAPI.getCVFile(), cv.FileName);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not download your CV'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>CV</CardTitle>
      </CardHeader>
      {cv ? (
        <div className="mb-4">
          <p className="break-words font-medium text-text-dark">{cv.FileName}</p>
          <p className="mb-3 text-sm text-text-muted">Uploaded {formatDate(cv.UploadedAt)}</p>
          <Button variant="secondary" size="sm" icon="download" loading={downloading} onClick={download}>
            Download
          </Button>
        </div>
      ) : (
        <p className="mb-4 text-sm text-text-muted">You have not uploaded a CV yet.</p>
      )}
      <FileUpload
        buttonLabel={cv ? 'Replace CV' : 'Upload CV'}
        hint="PDF, DOC or DOCX, up to 5 MB. Visible only to you and administrators."
        extensions={['.pdf', '.doc', '.docx']}
        maxSizeMb={5}
        upload={teacherAPI.uploadCV}
        onUploaded={onChanged}
      />
    </Card>
  );
}
