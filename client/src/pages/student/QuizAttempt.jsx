import { useParams } from 'react-router-dom';
import { coursesAPI, quizzesAPI } from '../../api/services';
import LoadError from '../../components/student/LoadError';
import QuizIntro from '../../components/student/QuizIntro';
import QuizResult from '../../components/student/QuizResult';
import QuizRunner from '../../components/student/QuizRunner';
import useQuizAttempt from '../../components/student/useQuizAttempt';
import useTour from '../../components/tour/useTour';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

// Only the steps of the part on screen are shown: the introduction, the questions or the result.
const TOUR = [
  {
    target: '[data-tour="quiz-facts"]',
    title: 'Before you start',
    text: 'The number of questions, the time you have and what you need to pass.',
  },
  {
    target: '[data-tour="quiz-start"]',
    title: 'Start when you are ready',
    text: 'The timer only starts when you press this button.',
  },
  {
    target: '[data-tour="quiz-questions"]',
    title: 'Jump to a question',
    text: 'Filled numbers are the questions you have answered.',
  },
  {
    target: '[data-tour="quiz-controls"]',
    title: 'Move on or finish',
    text: 'Go through the questions here, then submit the quiz.',
  },
  {
    target: '[data-tour="quiz-review"]',
    title: 'Your answers',
    text: 'See which answers were right and what the correct ones are.',
  },
];

async function loadQuiz(courseId, quizId) {
  const [quiz, course] = await Promise.all([quizzesAPI.getQuizById(quizId), coursesAPI.getCourseById(courseId)]);
  return { quiz: quiz.data, course: course.data };
}

function Quiz({ quiz, backTo, onRetake }) {
  const run = useQuizAttempt(quiz);

  // Back to the introduction, so the timer never starts without notice.
  const retake = () => {
    run.reset();
    onRetake();
  };

  if (run.attempt) return <QuizRunner questions={quiz.questions} run={run} />;
  if (run.result) {
    return <QuizResult questions={quiz.questions} result={run.result} backTo={backTo} onRetake={retake} />;
  }
  return <QuizIntro quiz={quiz} onStart={run.start} />;
}

export default function QuizAttempt() {
  useTour('student-quiz', TOUR);
  const { courseId, quizId } = useParams();
  const { data, loading, error, reload } = useAsync(() => loadQuiz(courseId, quizId), [courseId, quizId]);
  const backTo = `/student/course/${courseId}?tab=quizzes`;

  if (loading) return <Spinner centered />;
  if (error) return <LoadError error={error} onRetry={reload} backTo={backTo} backLabel="Back to course" />;

  const { quiz, course } = data;
  return (
    <>
      <PageHeader
        title={quiz.Title || 'Quiz'}
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: course.Title, to: backTo },
          { label: quiz.Title || 'Quiz' },
        ]}
      />
      <Quiz quiz={quiz} backTo={backTo} onRetake={reload} />
    </>
  );
}
