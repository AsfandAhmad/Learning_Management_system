import { useNavigate, useSearchParams } from 'react-router-dom';
import AddLessonForm from '../../components/content/AddLessonForm';
import useTour from '../../components/tour/useTour';
import PageHeader from '../../components/ui/PageHeader';
import { useToast } from '../../context/ToastContext';

/** `?course=` chooses the course and `?video=upload` starts with a file instead of a YouTube link. */
export default function AddLesson() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const courseId = params.get('course');
  const home = courseId
    ? { label: 'Course', to: `/teacher/courses/${courseId}` }
    : { label: 'Media library', to: '/teacher/media' };

  useTour('teacher-add-lesson', [
    {
      target: '[data-tour="lesson-place"]',
      title: 'Choose where it goes',
      text: 'Pick one of your courses and a section. You can make a new section here too.',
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
      text: 'The lesson is created first and then your files upload. Failed uploads can be tried again.',
    },
  ]);

  const handleSaved = ({ Title, CourseID }) => {
    toast.success(`"${Title}" was added`);
    navigate(`/teacher/courses/${CourseID}`);
  };

  return (
    <>
      <PageHeader
        title="Add a lesson"
        subtitle="Use a YouTube link or upload your own files"
        breadcrumbs={[home, { label: 'Add a lesson' }]}
      />
      <AddLessonForm
        role="teacher"
        initialCourseId={courseId}
        initialVideoSource={params.get('video') === 'upload' ? 'upload' : 'youtube'}
        onSaved={handleSaved}
        onCancel={() => navigate(home.to)}
      />
    </>
  );
}
