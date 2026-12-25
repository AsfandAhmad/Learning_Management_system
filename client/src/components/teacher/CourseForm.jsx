import Input from '../ui/Input';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, numberOrNull, requiredText, wholeNumber } from '../../utils/validation';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'].map((level) => ({ value: level, label: level }));

const toLines = (list = []) => list.join('\n');
const fromLines = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const toValues = (course) => ({
  title: course?.Title ?? '',
  description: course?.Description ?? '',
  category: course?.Category ?? '',
  level: course?.Level ?? 'Beginner',
  estimatedHours: course?.EstimatedHours ?? '',
  prerequisites: toLines(course?.prerequisitesList),
  learningOutcomes: toLines(course?.learningOutcomesList),
});

const toPayload = (values) => ({
  Title: values.title.trim(),
  Description: values.description.trim(),
  Category: values.category.trim() || null,
  Level: values.level,
  EstimatedHours: numberOrNull(values.estimatedHours),
  Prerequisites: fromLines(values.prerequisites),
  LearningOutcomes: fromLines(values.learningOutcomes),
});

const validate = (values) =>
  collectErrors({
    title: requiredText(values.title, 'Title', 150),
    description: requiredText(values.description, 'Description', 10000),
    category: values.category.trim().length > 50 && 'Category must be at most 50 characters',
    estimatedHours: wholeNumber(values.estimatedHours),
  });

/** `course` is the full course to edit, or omitted for a new one. `onSave(payload)` returns a promise. */
export default function CourseForm({ course, submitLabel, onSave, onCancel }) {
  const { field, formError, saving, handleSubmit } = useForm({
    initial: toValues(course),
    validate,
    onSubmit: (values) => onSave(toPayload(values)),
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormError message={formError} />
      <Input label="Title" required placeholder="Introduction to web development" {...field('title')} />
      <Textarea
        label="Description"
        required
        placeholder="What the course covers and who it is for"
        {...field('description')}
      />
      <div className="grid gap-x-4 sm:grid-cols-3">
        <Input label="Category" placeholder="Programming" {...field('category')} />
        <Select label="Level" options={LEVELS} placeholder={null} {...field('level')} />
        <Input label="Estimated hours" type="number" min="0" {...field('estimatedHours')} />
      </div>
      <Textarea label="Prerequisites" rows={3} hint="One per line" {...field('prerequisites')} />
      <Textarea label="Learning outcomes" rows={3} hint="One per line" {...field('learningOutcomes')} />
      <FormActions submitLabel={submitLabel} saving={saving} onCancel={onCancel} />
    </form>
  );
}
