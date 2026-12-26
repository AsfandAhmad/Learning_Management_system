import { useNavigate, useSearchParams } from 'react-router-dom';
import AddLessonForm from '../../components/content/AddLessonForm';
import useTour from '../../components/tour/useTour';
import PageHeader from '../../components/ui/PageHeader';
import { useToast } from '../../context/ToastContext';

const CONTENT_PATH = '/admin/content';

const TOUR = [
  {
    target: '[data-tour="lesson-place"]',
    title: 'Choose where it goes',
    text: 'Pick any course on the site and one of its sections. You can make a new section here too.',
  },
  {
    target: '[data-tour="lesson-video"]',
    title: 'Add a video',
    text: 'Paste a YouTube link or upload a video file. A lesson can also have no video.',
  },
  {
    target: '[data-tour="lesson-documents"]',
    title: 'Add documents',
    text: 'Handouts and slides are optional. Students can download them with the lesson.',
  },
  {
    target: '[data-tour="lesson-preview"]',
    title: 'Check it first',
    text: 'The video you chose plays here, so you can see that it works.',
  },
  {
    target: '[data-tour="lesson-save"]',
    title: 'Save',
    text: 'The lesson is created first and then your files upload. Set Visibility to hidden to publish it later.',
  },
];

/** `?course=` chooses the course; `?video=` is 'youtube' (the default), 'upload' or 'none'. */
export default function AddLesson() {
  useTour('admin-add-lesson', TOUR);
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const video = params.get('video');

  const handleSaved = ({ Title }) => {
    toast.success(`${Title} was added`);
    navigate(CONTENT_PATH);
  };

  return (
    <>
      <PageHeader
        title="Add a lesson"
        subtitle="Add a YouTube link, a video or documents to any course"
        breadcrumbs={[{ label: 'Content manager', to: CONTENT_PATH }, { label: 'Add a lesson' }]}
      />
      <AddLessonForm
        role="admin"
        initialCourseId={params.get('course')}
        initialVideoSource={['upload', 'none'].includes(video) ? video : 'youtube'}
        onSaved={handleSaved}
        onCancel={() => navigate(CONTENT_PATH)}
      />
    </>
  );
}
