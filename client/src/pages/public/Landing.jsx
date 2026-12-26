import { coursesAPI } from '../../api/services';
import Hero from '../../components/Hero';
import RoleCard from '../../components/RoleCard';
import Reveal from '../../components/effects/Reveal';
import CourseCategories from '../../components/public/CourseCategories';
import HomeSection from '../../components/public/HomeSection';
import LatestCourses from '../../components/public/LatestCourses';
import useTour from '../../components/tour/useTour';
import Icon from '../../components/ui/Icon';
import { useAuth } from '../../context/AuthContext';
import { features } from '../../data/features';
import useAsync from '../../hooks/useAsync';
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

const TOUR = [
  {
    target: '[data-tour="home-search"]',
    title: 'Search for a course',
    text: 'Type a subject, a course title or an instructor, then press Search.',
  },
  {
    target: '[data-tour="home-latest"]',
    title: 'See what is new',
    text: 'These are the newest courses. Choose one to read about it before you enroll.',
  },
  {
    target: '[data-tour="home-categories"]',
    title: 'Browse by subject',
    text: 'Choose a category to see only its courses.',
  },
  {
    target: '[data-tour="main-nav"]',
    title: 'Find your way around',
    text: 'Use this menu to open the courses, sign up or log in.',
  },
];

function Features() {
  return (
    <HomeSection title="What you can do on NexLern">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ title, description, icon }, index) => (
          <Reveal as="li" key={title} delay={(index % 3) * 80}>
            <div className="glass flex h-full items-start gap-4 rounded-xl p-6">
              <span className="shrink-0 rounded-lg bg-primary-light p-3 text-link">
                <Icon name={icon} className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-text-dark">{title}</h3>
                <p className="mt-2 text-text-muted">{description}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
    </HomeSection>
  );
}

function GetStarted() {
  return (
    <HomeSection title="Get started" subtitle="Choose how you want to use NexLern.">
      <div className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <RoleCard
            title="For students"
            icon="book"
            steps={STUDENT_STEPS}
            cta="Create a student account"
            to="/student/register"
          />
        </Reveal>
        <Reveal delay={80}>
          <RoleCard
            title="For instructors"
            icon="users"
            steps={INSTRUCTOR_STEPS}
            cta="Apply to teach"
            to="/instructor/register"
            variant="outline"
          />
        </Reveal>
      </div>
    </HomeSection>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const { data, loading, error, reload } = useAsync(
    async () => (await coursesAPI.getAllCourses()).data,
    [isAuthenticated]
  );
  useDocumentTitle('Learn Next. Grow Always.');
  useTour('home', TOUR);

  return (
    <div className="pb-12">
      <Hero />
      <LatestCourses courses={data} loading={loading} error={error} onRetry={reload} />
      {data && <CourseCategories courses={data} />}
      <Features />
      {!isAuthenticated && <GetStarted />}
    </div>
  );
}
