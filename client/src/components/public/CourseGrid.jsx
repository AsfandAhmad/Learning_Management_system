import Reveal from '../effects/Reveal';
import Spinner from '../ui/Spinner';
import CourseCard from './CourseCard';

const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';
const PLACEHOLDERS = [1, 2, 3];

export function CourseGridLoading() {
  return (
    <>
      <p role="status" className="mb-4 flex items-center gap-2 text-sm text-text-muted">
        <Spinner size="sm" label={null} />
        Loading courses
      </p>
      <div aria-hidden="true" className={GRID}>
        {PLACEHOLDERS.map((key) => (
          <div key={key} className="glass overflow-hidden rounded-xl">
            <div className="h-44 bg-primary-light" />
            <div className="space-y-4 p-5 pb-16">
              <div className="h-4 w-1/3 rounded bg-surface-raised" />
              <div className="h-5 w-4/5 rounded bg-surface-raised" />
              <div className="h-4 w-1/2 rounded bg-surface-raised" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default function CourseGrid({ courses, headingLevel, ...props }) {
  return (
    <ul className={GRID} {...props}>
      {courses.map((course, index) => (
        <Reveal as="li" key={course.CourseID} delay={(index % 3) * 80}>
          <CourseCard course={course} headingLevel={headingLevel} />
        </Reveal>
      ))}
    </ul>
  );
}
