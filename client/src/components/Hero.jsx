import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../context/authPaths';
import HeroDragon from './art/HeroDragon';
import CourseSearch from './public/CourseSearch';
import Button from './ui/Button';

/** The rings behind the dragon, which give it a place to rest. */
function Portal() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-[6%]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--glow),transparent_70%)]" />
      <div className="absolute inset-[4%] rounded-full border border-border" />
      <div className="absolute inset-[13%] rounded-full border-2 border-primary shadow-[0_0_40px_var(--glow),inset_0_0_40px_var(--glow)]" />
    </div>
  );
}

export default function Hero() {
  const { user } = useAuth();

  return (
    <section className="overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:min-h-[38rem] lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-16">
        <div>
          <h1 className="text-glow text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-text-dark sm:text-6xl xl:text-7xl">
            Learn without limits
          </h1>
          <p className="mb-8 mt-5 max-w-xl text-lg text-text-muted">
            Take courses built by approved instructors, test yourself with quizzes and assignments, and keep track of
            your progress.
          </p>
          <div className="max-w-xl">
            <CourseSearch />
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row" data-tour="home-start">
            {user ? (
              <Button to={dashboardPath(user.role)} size="lg">
                Go to your dashboard
              </Button>
            ) : (
              <Button to="/student/register" size="lg">
                Sign up as a student
              </Button>
            )}
            <Button to="/courses" size="lg" variant="outline">
              Browse courses
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-64 sm:max-w-80 lg:max-w-[32rem]">
          <Portal />
          <HeroDragon size={512} className="relative" />
        </div>
      </div>
    </section>
  );
}
