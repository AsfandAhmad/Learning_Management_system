import { useId, useRef, useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

const MB = 1024 * 1024;

function findProblem(files, extensions, maxSizeMb) {
  for (const { name, size } of files) {
    const dot = name.lastIndexOf('.');
    if (dot < 0 || !extensions.includes(name.slice(dot).toLowerCase())) return `${name}: this file type is not accepted`;
    if (size > maxSizeMb * MB) return `${name}: the file is larger than ${maxSizeMb} MB`;
  }
  return '';
}

/**
 * Uploads as soon as files are chosen, one after another.
 * `upload(file, onProgress)` sends one file; `onUploaded` runs once after any of them succeeded.
 */
export default function FileUpload({ buttonLabel, hint, extensions, maxSizeMb, multiple = false, upload, onUploaded }) {
  const toast = useToast();
  const input = useRef(null);
  const hintId = useId();
  const [current, setCurrent] = useState(null);
  const [error, setError] = useState('');

  const handleChange = async (event) => {
    const files = [...event.target.files];
    // Choosing the same file again must still fire a change event.
    event.target.value = '';
    const problem = findProblem(files, extensions, maxSizeMb);
    setError(problem);
    if (problem || files.length === 0) return;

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
      <input
        ref={input}
        type="file"
        hidden
        accept={extensions.join(',')}
        multiple={multiple}
        onChange={handleChange}
      />
      <Button
        variant="outline"
        size="sm"
        icon="upload"
        loading={current !== null}
        aria-describedby={hintId}
        onClick={() => input.current.click()}
      >
        {buttonLabel}
      </Button>
      <p id={hintId} className="mt-1 text-sm text-text-muted">
        {hint}
      </p>
      {current && (
        <div className="mt-3 break-words">
          <ProgressBar label={`Uploading ${current.name}`} value={current.percent} />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 break-words text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
