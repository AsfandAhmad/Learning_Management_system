import TextPage, { DraftNotice } from '../../components/public/TextPage';
import { TEXT_TOUR } from '../../components/public/textTour';
import useTour from '../../components/tour/useTour';

const SECTIONS = [
  {
    title: 'Accounts',
    items: [
      'Students can use the site as soon as they register. Instructors need approval from an administrator first.',
      'Administrators can reject an instructor application, withdraw an approval and block a student account.',
    ],
  },
  {
    title: 'Courses',
    items: [
      'Instructors write and publish their own courses. A course is visible to the public once it is published.',
      'Administrators can add, change, hide or delete content in any course.',
      'Students can leave a course. Instructors cannot delete a course while students are enrolled in it.',
    ],
  },
  {
    title: 'Assessments and certificates',
    items: [
      'Quizzes are marked automatically. Assignments are graded by the course instructor.',
      'A certificate records that an instructor confirmed you completed their course on this site.',
    ],
  },
  {
    title: 'For the site owner to add',
    items: [
      'Rules on acceptable use and on who owns uploaded content.',
      'Any legal terms that apply, and how to contact the site owner.',
    ],
  },
];

export default function Terms() {
  useTour('terms', TEXT_TOUR);

  return (
    <TextPage
      title="Terms of use"
      subtitle="How accounts, courses and certificates work on this site"
      notice={<DraftNotice />}
      sections={SECTIONS}
    />
  );
}
