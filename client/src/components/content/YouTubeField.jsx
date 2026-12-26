import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { parseYouTubeId } from '../../utils/youtube';
import YouTubePreview from './YouTubePreview';

/**
 * A YouTube link with a "Check link" button. Takes the same props as Input, so `{...field('link')}` works.
 * The preview appears below the field; pass `onCheck(videoId)` to show it somewhere else instead.
 */
export default function YouTubeField({ value, error, onCheck, ...inputProps }) {
  const [checkedValue, setCheckedValue] = useState(null);
  const videoId = parseYouTubeId(value);
  // Editing the link makes the last check out of date.
  const isChecked = checkedValue === value;
  const checkError = isChecked && !videoId ? 'Enter a valid YouTube link' : '';

  const check = () => {
    setCheckedValue(value);
    if (videoId) onCheck?.(videoId);
  };

  return (
    <div className="mb-4">
      <Input
        label="YouTube link"
        inputMode="url"
        placeholder="https://www.youtube.com/watch?v=..."
        className="mb-3"
        {...inputProps}
        value={value}
        error={error || checkError}
      />
      <Button variant="outline" size="sm" icon="play" disabled={!value.trim()} onClick={check}>
        Check link
      </Button>
      {isChecked && videoId && !onCheck && (
        <div className="mt-4">
          <YouTubePreview videoId={videoId} />
        </div>
      )}
    </div>
  );
}
