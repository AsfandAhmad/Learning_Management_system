import Dragon from '../../components/art/Dragon';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const ROLES = [
  {
    title: 'For students',
    icon: 'book',
    items: [
      'Browse the published courses and enroll in the ones you want.',
      'Study video, text and document lessons, and keep notes as you go.',
      'Take quizzes and hand in assignments for your instructor to grade.',
      'Follow your progress and collect the certificates your instructors issue.',
    ],
  },
  {
    title: 'For instructors',
    icon: 'users',
    items: [
      'Build a course from sections, lessons, quizzes and assignments, and publish it when it is ready.',
      'See who has enrolled and how far they have got.',
      'Grade submissions, leave feedback and issue certificates to students who finish.',
    ],
  },
];

const APPROVAL = [
  'Anyone can apply to teach. An administrator reviews each application, and the CV if one was sent.',
  'Only approved instructors can log in and create courses.',
];

const TOUR = [
  {
    target: '[data-tour="about-roles"]',
    title: 'Two ways to use NexLern',
    text: 'Read what students and instructors can do here.',
  },
  {
    target: '[data-tour="about-actions"]',
    title: 'Ready to start?',
    text: 'Look through the courses, or apply to teach your own.',
  },
];

function RoleSummary({ title, icon, items }) {
  return (
    <section className="glass rounded-xl p-5 sm:p-8">
      <div className="mb-6 flex items-center gap-4">
        <span className="rounded-xl bg-primary-light p-3 text-link">
          <Icon name={icon} className="h-7 w-7" />
        </span>
        <h2 className="text-2xl font-bold text-text-dark">{title}</h2>
      </div>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-text-dark">
            <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-link" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function About() {
  useDocumentTitle('About NexLern');
  useTour('about', TOUR);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-12 grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h1 className="text-glow text-4xl font-extrabold tracking-tight text-text-dark sm:text-6xl">
            About NexLern
          </h1>
          <p className="mt-5 max-w-xl text-lg text-text-muted">
            NexLern is a learning management system where instructors publish courses and students take them.
          </p>
          <div data-tour="about-actions" className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to="/courses" size="lg">
              Browse courses
            </Button>
            <Button to="/instructor/register" size="lg" variant="outline">
              Apply to teach
            </Button>
          </div>
        </div>
        <Dragon pose="rest" size={320} className="mx-auto hidden -scale-x-100 md:block" />
      </div>
      <div data-tour="about-roles" className="grid gap-6 md:grid-cols-2">
        {ROLES.map((role) => (
          <RoleSummary key={role.title} {...role} />
        ))}
      </div>
      <section className="glass mt-6 grid gap-5 rounded-xl p-5 sm:p-8 md:grid-cols-[1fr_1.6fr] md:gap-10">
        <h2 className="text-2xl font-bold text-text-dark">How instructors are approved</h2>
        <div className="space-y-4 text-text-dark">
          {APPROVAL.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </section>
    </div>
  );
}
