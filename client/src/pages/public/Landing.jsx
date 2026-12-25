import Hero from '../../components/Hero';
import RoleCard from '../../components/RoleCard';
import LatestCourses from '../../components/public/LatestCourses';
import Icon from '../../components/ui/Icon';
import { useAuth } from '../../context/AuthContext';
import { features } from '../../data/features';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const STUDENT_STEPS = [
  'Create an account and choose a course.',
  'Work through the lessons at your own pace.',
  'Take the quizzes and hand in the assignments.',
];

const INSTRUCTOR_STEPS = [
  'Apply with your details and, if you like, a CV.',
  'Log in once an administrator approves you.',
  'Build courses, publish them and grade your students.',
];

function Features() {
  return (
    <section className="bg-gradient-to-br from-primary-dark to-black px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-2xl font-extrabold text-white sm:text-3xl">What you can do on NexLern</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, description, icon }) => (
            <li key={title} className="rounded-xl bg-surface-card p-6">
              <span className="mb-4 inline-flex rounded-lg bg-primary-light p-3 text-primary">
                <Icon name={icon} className="h-6 w-6" />
              </span>
              <h3 className="text-lg font-bold text-text-dark">{title}</h3>
              <p className="mt-2 text-sm text-text-muted">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function GetStarted() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h2 className="mb-8 text-center text-2xl font-extrabold text-text-dark sm:text-3xl">Get started</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <RoleCard
          title="For students"
          icon="book"
          steps={STUDENT_STEPS}
          cta="Create a student account"
          to="/student/register"
        />
        <RoleCard
          title="For instructors"
          icon="users"
          steps={INSTRUCTOR_STEPS}
          cta="Apply to teach"
          to="/instructor/register"
          variant="outline"
        />
      </div>
    </section>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  useDocumentTitle('Learn Next. Grow Always.');

  return (
    <>
      <Hero />
      <LatestCourses />
      <Features />
      {!isAuthenticated && <GetStarted />}
    </>
  );
}
