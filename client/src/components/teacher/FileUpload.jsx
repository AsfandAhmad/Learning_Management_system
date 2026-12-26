import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { useToast } from '../../context/ToastContext';
import FileDropzone from '../content/FileDropzone';
import ProgressBar from '../ui/ProgressBar';

/**
 * Uploads as soon as files are chosen or dropped, one after another. `rules` is { extensions, maxSizeMb }.
 * `upload(file, onProgress)` sends one file; `onUploaded` runs once after any of them succeeded.
 */
export default function FileUpload({ buttonLabel, hint, rules, multiple = false, upload, onUploaded }) {
  const toast = useToast();
  const [current, setCurrent] = useState(null);

  const uploadAll = async (files) => {
    let uploaded = 0;
    try {
      for (const file of files) {
        setCurrent({ name: file.name, percent: 0 });
        await upload(file, (percent) => setCurrent({ name: file.name, percent }));
        uploaded += 1;
      }
      toast.success(uploaded === 1 ? `${files[0].name} uploaded` : `${uploaded} files uploaded`);
    } catch (uploadError) {
      toast.error(`${files[uploaded].name}: ${getErrorMessage(uploadError, 'Upload failed')}`);
    }
    if (uploaded > 0) await onUploaded();
    setCurrent(null);
  };

  return (
    <div>
      <FileDropzone
        label={buttonLabel}
        hint={hint}
        rules={rules}
        multiple={multiple}
        disabled={current !== null}
        onFiles={uploadAll}
      />
      {current && (
        <div className="mt-3 break-words">
          <ProgressBar label={`Uploading ${current.name}`} value={current.percent} />
        </div>
      )}
    </div>
  );
}
