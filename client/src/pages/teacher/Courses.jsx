import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import CourseCard from '../../components/teacher/CourseCard';
import CreateCourseModal from '../../components/teacher/CreateCourseModal';
import Reveal from '../../components/effects/Reveal';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Input from '../../components/ui/Input';
import PageHeader from '../../components/ui/PageHeader';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

const STATUSES = ['Published', 'Draft', 'Rejected'].map((status) => ({ value: status, label: status }));

function CourseList({ courses }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const query = search.trim().toLowerCase();
  const visible = courses.filter(
    (course) => (!status || course.Status === status) && course.Title.toLowerCase().includes(query)
  );

  return (
    <>
      <Card className="mb-6">
        <div data-tour="course-filters" className="grid gap-4 sm:grid-cols-[1fr_12rem]">
          <Input
            label="Search"
            type="search"
            placeholder="Course title"
            className=""
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            label="Status"
            options={STATUSES}
            placeholder="All"
            className=""
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>
      </Card>
      {visible.length === 0 ? (
        <EmptyState icon="search" title="No matching courses" description="Try another title or status." />
      ) : (
        <ul data-tour="course-list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((course) => (
            <Reveal as="li" key={course.CourseID}>
              <CourseCard course={course} />
            </Reveal>
          ))}
        </ul>
      )}
    </>
  );
}

export default function Courses() {
  const [creating, setCreating] = useState(false);
  const {
    data: courses,
    loading,
    error,
    reload,
  } = useAsync(async () => (await coursesAPI.getTeacherCourses()).data);

  useTour('teacher-courses', [
    {
      target: '[data-tour="course-create"]',
      title: 'Create a course',
      text: 'A new course starts as a draft. Only you can see it until you publish it.',
    },
    {
      target: '[data-tour="course-filters"]',
      title: 'Find a course',
      text: 'Search by title, or show only published courses or drafts.',
    },
    {
      target: '[data-tour="course-list"]',
      title: 'Open a course',
      text: 'Press "Manage course" to add lessons and quizzes, see students and change settings.',
    },
  ]);

  const createButton = (
    <span data-tour="course-create">
      <Button icon="plus" onClick={() => setCreating(true)}>
        Create course
      </Button>
    </span>
  );

  return (
    <>
      <PageHeader title="My courses" subtitle="Build, publish and manage your courses" actions={courses?.length > 0 && createButton} />
      {loading && <Spinner size="lg" centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {courses?.length === 0 && (
        <EmptyState
          icon="book"
          title="No courses yet"
          description="Create a course as a draft, add its lessons, then publish it."
          action={createButton}
        />
      )}
      {courses?.length > 0 && <CourseList courses={courses} />}
      {creating && <CreateCourseModal onClose={() => setCreating(false)} />}
    </>
  );
}
