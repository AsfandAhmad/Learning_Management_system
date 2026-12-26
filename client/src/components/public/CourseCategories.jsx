import { Link } from 'react-router-dom';
import { countOf } from '../../utils/format';
import Reveal from '../effects/Reveal';
import Icon from '../ui/Icon';
import HomeSection from './HomeSection';

const SHOWN = 8;

/** The categories in use, with the most courses first. */
function countCategories(courses) {
  const counts = new Map();
  courses.forEach(({ Category }) => {
    if (Category) counts.set(Category, (counts.get(Category) ?? 0) + 1);
  });
  return [...counts].sort(([nameA, a], [nameB, b]) => b - a || nameA.localeCompare(nameB));
}

export default function CourseCategories({ courses }) {
  const categories = countCategories(courses).slice(0, SHOWN);
  if (!categories.length) return null;

  return (
    <HomeSection title="Browse by category" subtitle="Pick a subject to see its courses." data-tour="home-categories">
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
        {categories.map(([name, count], index) => (
          <Reveal as="li" key={name} delay={(index % 4) * 60}>
            <Link
              to={`/courses?${new URLSearchParams({ category: name })}`}
              className="glass hover-lift group flex h-full items-center gap-4 rounded-xl p-4"
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary text-2xl font-extrabold uppercase text-white"
              >
                {name.trim().charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-bold text-text-dark group-hover:text-link">{name}</span>
                <span className="text-sm text-text-muted">{countOf(count, 'course')}</span>
              </span>
              <Icon name="chevron-right" className="h-5 w-5 shrink-0 text-link" />
            </Link>
          </Reveal>
        ))}
      </ul>
    </HomeSection>
  );
}
