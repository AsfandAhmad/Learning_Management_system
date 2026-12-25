import { useParams } from 'react-router-dom';
import { coursesAPI, quizzesAPI } from '../../api/services';
import LoadError from '../../components/student/LoadError';
import QuizIntro from '../../components/student/QuizIntro';
import QuizResult from '../../components/student/QuizResult';
import QuizRunner from '../../components/student/QuizRunner';
import useQuizAttempt from '../../components/student/useQuizAttempt';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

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
