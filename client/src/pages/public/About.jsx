import TextPage from '../../components/public/TextPage';
import Button from '../../components/ui/Button';

const SECTIONS = [
  {
    title: 'For students',
    items: [
      'Browse the published courses and enroll in the ones you want.',
      'Study video, text and document lessons, and keep notes as you go.',
      'Take quizzes and hand in assignments for your instructor to grade.',
      'Follow your progress and collect the certificates your instructors issue.',
    ],
  },
  {
    title: 'For instructors',
    items: [
      'Build a course from sections, lessons, quizzes and assignments, and publish it when it is ready.',
      'See who has enrolled and how far they have got.',
      'Grade submissions, leave feedback and issue certificates to students who finish.',
    ],
  },
  {
    title: 'How instructors are approved',
    items: [
      'Anyone can apply to teach. An administrator reviews each application, and the CV if one was sent.',
      'Only approved instructors can log in and create courses.',
    ],
  },
];

export default function About() {
  return (
    <TextPage
      title="About NexLern"
      subtitle="NexLern is a learning management system where instructors publish courses and students take them."
      sections={SECTIONS}
    >
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button to="/courses">Browse courses</Button>
        <Button to="/instructor/register" variant="outline">
          Apply to teach
        </Button>
      </div>
    </TextPage>
  );
}
