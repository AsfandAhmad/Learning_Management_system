import { lessonsAPI } from '../../api/services';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import { LESSON_KINDS, lessonKind, uploadedVideoUrl } from './lessonContent';
import useForm from '../../hooks/useForm';
import { collectErrors, numberOrNull, requiredText, wholeNumber } from '../../utils/validation';
import { isYouTubeAddress, parseYouTubeId } from '../../utils/youtube';
import YouTubePreview from '../content/YouTubePreview';

const KIND_OPTIONS = Object.entries(LESSON_KINDS).map(([value, { label }]) => ({ value, label }));

const LINK_FIELDS = {
  Video: { label: 'Video link', hint: 'A YouTube or other video address. You can upload a file instead once the lesson is saved.' },
  PDF: { label: 'Document link', hint: 'You can upload files instead once the lesson is saved.' },
};

// Older readings can carry a link, which must stay visible so that saving does not silently drop it.
const linkFieldFor = (kind, lesson) => {
  if (uploadedVideoUrl(lesson)) return null;
  const hasLink = Boolean(lesson?.ContentURL || lesson?.VideoURL);
  return LINK_FIELDS[kind] ?? (hasLink ? { label: 'Link', hint: 'Clear this to remove the link from the lesson.' } : null);
};

const toValues = (lesson) => ({
  title: lesson?.Title ?? '',
  kind: lesson ? lessonKind(lesson) : 'Video',
  link: uploadedVideoUrl(lesson) ? '' : lesson?.ContentURL || lesson?.VideoURL || '',
  duration: lesson?.VideoDuration || '',
  content: lesson?.Content ?? '',
});

// A link that was saved earlier is left alone, so that the rest of an old lesson can still be edited.
function linkError(link, savedLink) {
  if (!link || link === savedLink) return '';
  if (link.length > 255) return 'The link must be at most 255 characters';
  if (isYouTubeAddress(link) && !parseYouTubeId(link)) return 'Enter a valid YouTube link';
  return /^(https?:\/\/|\/uploads\/)/i.test(link) ? '' : 'The link must start with http:// or https://';
}

const validate = (values, lesson) =>
  collectErrors({
    title: requiredText(values.title, 'Title', 150),
    link: linkFieldFor(values.kind, lesson) && linkError(values.link.trim(), toValues(lesson).link),
    duration: values.kind === 'Video' && wholeNumber(values.duration),
  });

function toPayload(values, lesson) {
  const { kind } = values;
  const payload = { Title: values.title.trim(), ContentType: kind, Content: values.content.trim() || null };
  // Older lessons carry finer-grained types; keep them unless the kind really changes.
  if (!lesson || lesson.ContentType !== kind) payload.LessonType = LESSON_KINDS[kind].lessonType;
  if (kind === 'Video') payload.VideoDuration = numberOrNull(values.duration);
  // Sending a link would replace, and delete, an uploaded video.
  if (!uploadedVideoUrl(lesson)) {
    const link = (linkFieldFor(kind, lesson) && values.link.trim()) || null;
    payload.ContentURL = link;
    payload.VideoURL = kind === 'Video' || (kind === 'Text' && lesson?.VideoURL) ? link : null;
  }
  return payload;
}

/** Creates a lesson in the section, or updates `lesson`. `onSaved(lessonId)` runs after a successful save. */
export default function LessonForm({ sectionId, lesson, onSaved, onCancel }) {
  const { values, field, formError, saving, handleSubmit } = useForm({
    initial: toValues(lesson),
    validate: (submitted) => validate(submitted, lesson),
    onSubmit: async (submitted) => {
      const payload = toPayload(submitted, lesson);
      if (lesson) {
        await lessonsAPI.updateLesson(sectionId, lesson.LessonID, payload);
        await onSaved(lesson.LessonID);
      } else {
        const { data } = await lessonsAPI.createLesson(sectionId, payload);
        await onSaved(data.LessonID);
      }
    },
  });
  const linkField = linkFieldFor(values.kind, lesson);
  const youTubeId = linkField && values.kind === 'Video' && parseYouTubeId(values.link);

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormError message={formError} />
      <Input label="Title" required placeholder="Introduction to HTML tags" {...field('title')} />
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Select label="Type" options={KIND_OPTIONS} placeholder={null} {...field('kind')} />
        {values.kind === 'Video' && (
          <Input label="Duration (minutes)" type="number" min="0" {...field('duration')} />
        )}
      </div>
      {linkField && <Input inputMode="url" placeholder="https://" {...linkField} {...field('link')} />}
      {youTubeId && (
        <div className="mb-4 max-w-md">
          <YouTubePreview videoId={youTubeId} />
        </div>
      )}
      <Textarea label="Lesson text" rows={6} hint="Shown to students with the lesson" {...field('content')} />
      <FormActions
        submitLabel={lesson ? 'Save lesson' : 'Create lesson'}
        saving={saving}
        onCancel={onCancel}
        cancelLabel={lesson ? 'Close' : 'Cancel'}
      />
    </form>
  );
}
