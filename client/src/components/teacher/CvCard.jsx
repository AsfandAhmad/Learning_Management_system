import { useState } from 'react';
import { getErrorMessage, saveFile } from '../../api/http';
import { teacherAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card, { CardHeader, CardTitle } from '../ui/Card';
import FileUpload from './FileUpload';
import IconTile from './IconTile';
import { formatDate } from '../../utils/format';

const CV_FILES = { extensions: ['.pdf', '.doc', '.docx'], maxSizeMb: 5 };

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
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-input p-3">
          <IconTile name="file" />
          <div className="min-w-0 flex-1 basis-40">
            <p className="break-words font-medium text-text-dark">{cv.FileName}</p>
            <p className="text-sm text-text-muted">Uploaded {formatDate(cv.UploadedAt)}</p>
          </div>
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
        rules={CV_FILES}
        upload={teacherAPI.uploadCV}
        onUploaded={onChanged}
      />
    </Card>
  );
}
