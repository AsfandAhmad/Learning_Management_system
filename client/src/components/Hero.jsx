import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../context/authPaths';
import Button from './ui/Button';
import Icon from './ui/Icon';
import './Hero.css';

const BOOKS = [
  { color: 'bg-badge-blue', style: { top: 10, left: 20, '--angle': '-8deg' } },
  { color: 'bg-badge-green', style: { top: 70, left: 125, '--angle': '5deg', animationDelay: '-1.3s' } },
  { color: 'bg-badge-purple', style: { top: 150, left: 35, '--angle': '-3deg', animationDelay: '-2.6s' } },
];

const STARS = [
  { top: 10, right: 120, animationDelay: '-1.8s' },
  { top: 220, right: 90, animationDelay: '-3s' },
];

const ON_DARK = 'border-white focus-visible:outline-white';
const SOLID = `${ON_DARK} bg-white! text-primary! hover:border-primary-light hover:bg-primary-light!`;
const OUTLINE = `${ON_DARK} text-white! hover:bg-white/10!`;

function HeroScene() {
  return (
    <div className="hero-scene hidden lg:block" aria-hidden="true">
      {BOOKS.map(({ color, style }) => (
        <div key={color} className={`hero-float hero-book text-white ${color}`} style={style}>
          <Icon name="book" className="h-9 w-9" />
        </div>
      ))}
      <div
        className="hero-float hero-badge bg-white text-primary"
        style={{ top: 20, right: 10, animationDelay: '-0.8s' }}
      >
        <Icon name="award" className="h-9 w-9" />
      </div>
      {STARS.map((style) => (
        <div key={style.top} className="hero-float hero-star bg-warning-light" style={style} />
      ))}
    </div>
  );
}

export default function Hero() {
  const { user } = useAuth();

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex items-center justify-between gap-8 overflow-hidden rounded-2xl bg-primary-dark px-6 py-12 text-center shadow-xl sm:px-10 md:py-20 md:text-left lg:px-16">
        <div className="flex-1">
          <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">Learn without limits</h1>
          <p className="mx-auto mb-8 mt-5 max-w-lg text-lg text-white/90 md:mx-0">
            Take courses built by approved instructors, test yourself with quizzes and assignments, and keep track of
            your progress.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row md:justify-start">
            <Button to="/courses" size="lg" className={SOLID}>
              Browse courses
            </Button>
            {user ? (
              <Button to={dashboardPath(user.role)} size="lg" className={OUTLINE}>
                Go to your dashboard
              </Button>
            ) : (
              <Button to="/student/register" size="lg" className={OUTLINE}>
                Sign up as a student
              </Button>
            )}
          </div>
        </div>
        <HeroScene />
      </div>
    </section>
  );
}
