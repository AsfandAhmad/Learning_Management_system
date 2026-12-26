import TextPage, { DraftNotice } from '../../components/public/TextPage';
import { TEXT_TOUR } from '../../components/public/textTour';
import useTour from '../../components/tour/useTour';

const SECTIONS = [
  {
    title: 'What is stored about every account',
    items: [
      'Your name, your email address and the date you registered.',
      'A one-way hash of your password. The password itself is not stored.',
    ],
  },
  {
    title: 'What is stored about students',
    items: [
      'The courses you enroll in, the lessons you complete, your position in videos and the time you spend.',
      'Your quiz scores, your assignment submissions including uploaded files, and the grades and feedback you receive.',
      'The notes you write, the certificates you are issued, your study streak and a log of learning activity by date.',
    ],
  },
  {
    title: 'What is stored about instructors',
    items: [
      'Your qualification, your bio and your CV if you upload one.',
      'The result of your application, including the reason if it was rejected.',
      'The courses, lessons, files, quizzes and assignments you create.',
    ],
  },
  {
    title: 'Who can see it',
    items: [
      'An instructor’s name, qualification and bio are available to anyone who can open one of their courses.',
      'Instructors can see the names, email addresses, progress and submitted work of students in their own courses.',
      'Administrators can see account details, enrollments and instructor CVs.',
      'CVs and assignment files are only served to people who are logged in and allowed to open them.',
    ],
  },
  {
    title: 'Your browser and other services',
    items: [
      'A login token is kept in your browser’s local storage until you log out or it expires after seven days.',
      'Your light or dark theme and the page tours you have seen are remembered in the same storage on this device.',
      'The help chat answers from a list built into the page. Your questions are not sent or saved.',
      'The site’s font is loaded from Google Fonts, so your browser contacts Google when you open a page.',
      'A lesson may link to or embed a video hosted on another website, which has its own privacy terms.',
    ],
  },
  {
    title: 'For the site owner to add',
    items: [
      'Who runs this site and how to contact them.',
      'How long data is kept, where it is hosted, and how to ask for a copy or for deletion.',
    ],
  },
];

export default function Privacy() {
  useTour('privacy', TEXT_TOUR);

  return (
    <TextPage
      title="Privacy notice"
      subtitle="What this application stores and who can see it"
      notice={<DraftNotice />}
      sections={SECTIONS}
    />
  );
}
