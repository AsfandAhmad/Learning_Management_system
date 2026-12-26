import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { coursesAPI, enrollmentsAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import CourseCard from '../../components/student/CourseCard';
import Reveal from '../../components/effects/Reveal';
import useTour from '../../components/tour/useTour';
import { countOf } from '../../utils/format';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Input from '../../components/ui/Input';
import PageHeader from '../../components/ui/PageHeader';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';

const TOUR = [
  {
    target: '[data-tour="course-filters"]',
    title: 'Find a course',
    text: 'Type a topic or an instructor, or pick a category and a level.',
  },
  {
    target: '[data-tour="course-list"]',
    title: 'Join a course',
    text: 'Enroll starts the course right away. Details shows what it covers first.',
  },
];

const toOptions = (values) => values.map((value) => ({ value, label: value }));
const LEVEL_OPTIONS = toOptions(['Beginner', 'Intermediate', 'Advanced']);

function matches(course, { search, category, level }) {
  const text = `${course.Title} ${course.Description ?? ''} ${course.TeacherName}`.toLowerCase();
  return (
    text.includes(search.trim().toLowerCase()) &&
    (!category || course.Category === category) &&
    (!level || course.Level === level)
  );
}

export default function BrowseCourses() {
  useTour('student-browse', TOUR);
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [enrollingId, setEnrollingId] = useState(null);
  const { data: courses, loading, error, reload } = useAsync(async () => (await coursesAPI.getAllCourses()).data);

  // Kept in the URL so that returning from a course restores the same list.
  const filters = {
    search: searchParams.get('search') ?? '',
    category: searchParams.get('category') ?? '',
    level: searchParams.get('level') ?? '',
  };

  const setFilter = (name) => (event) => {
    const next = new URLSearchParams(searchParams);
    if (event.target.value) next.set(name, event.target.value);
    else next.delete(name);
    setSearchParams(next, { replace: true });
  };

  const enroll = async (course) => {
    setEnrollingId(course.CourseID);
    try {
      await enrollmentsAPI.enrollInCourse(course.CourseID);
      toast.success(`You are enrolled in ${course.Title}.`);
      navigate(`/student/course/${course.CourseID}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not enroll in this course.'));
      setEnrollingId(null);
      reload();
    }
  };

  const renderCourses = () => {
    if (loading) return <Spinner centered />;
    if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;
    if (courses.length === 0) {
      return <EmptyState icon="book" title="No courses yet" description="Published courses will appear here." />;
    }

    const categories = [...new Set(courses.map((course) => course.Category).filter(Boolean))].sort();
    const visible = courses.filter((course) => matches(course, filters));

    return (
      <>
        <div data-tour="course-filters">
          <Card className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              type="search"
              label="Search"
              placeholder="Title, topic or instructor"
              value={filters.search}
              onChange={setFilter('search')}
              className="lg:col-span-2"
            />
            <Select
              label="Category"
              placeholder="All categories"
              options={toOptions(categories)}
              value={filters.category}
              onChange={setFilter('category')}
              className=""
            />
            <Select
              label="Level"
              placeholder="All levels"
              options={LEVEL_OPTIONS}
              value={filters.level}
              onChange={setFilter('level')}
              className=""
            />
          </Card>
        </div>
        <p role="status" className="mb-4 text-sm text-text-muted">
          {countOf(visible.length, 'course')}
        </p>
        {visible.length > 0 ? (
          <ul data-tour="course-list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((course) => (
              <Reveal as="li" key={course.CourseID}>
                <CourseCard course={course} onEnroll={enroll} enrolling={enrollingId === course.CourseID} />
              </Reveal>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon="search"
            title="No matching courses"
            description="Try a different search or remove a filter."
            action={
              <Button variant="outline" onClick={() => setSearchParams({}, { replace: true })}>
                Clear filters
              </Button>
            }
          />
        )}
      </>
    );
  };

  return (
    <>
      <PageHeader title="Browse courses" subtitle="Find a course and start learning." />
      {renderCourses()}
    </>
  );
}
