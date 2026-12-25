import { useCallback, useEffect, useRef, useState } from 'react';
import { quizzesAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import { useAuth } from '../../context/AuthContext';

function readAttempt(storageKey) {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

const secondsUntil = (deadline) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

/**
 * One run through a quiz. The answers and the deadline are kept in sessionStorage, so a
 * refresh neither loses work nor resets the clock. Submits by itself when time runs out.
 */
export default function useQuizAttempt(quiz) {
  const { user } = useAuth();
  const storageKey = `quiz-attempt:${user.studentId}:${quiz.QuizID}`;

  // { deadline: timestamp or null, answers: { [QuestionID]: 'A' } }
  const [attempt, setAttempt] = useState(() => readAttempt(storageKey));
  const [secondsLeft, setSecondsLeft] = useState(() => (attempt?.deadline ? secondsUntil(attempt.deadline) : null));
  const [result, setResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);

  const deadline = attempt?.deadline ?? null;
  const answers = attempt?.answers;
  const isTimeUp = deadline !== null && secondsLeft === 0;

  useEffect(() => {
    if (attempt) sessionStorage.setItem(storageKey, JSON.stringify(attempt));
  }, [attempt, storageKey]);

  useEffect(() => {
    if (deadline === null) return undefined;
    const timer = setInterval(() => setSecondsLeft(secondsUntil(deadline)), 500);
    return () => clearInterval(timer);
  }, [deadline]);

  const submit = useCallback(async () => {
    // State updates are too late to stop a click that coincides with the deadline.
    if (submitting.current) return;
    submitting.current = true;
    setIsSubmitting(true);
    setError('');
    try {
      const { data } = await quizzesAPI.submitQuiz(quiz.QuizID, answers);
      sessionStorage.removeItem(storageKey);
      setResult(data);
      setAttempt(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not submit the quiz.'));
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }, [quiz.QuizID, answers, storageKey]);

  useEffect(() => {
    if (isTimeUp) submit();
  }, [isTimeUp, submit]);

  const start = () => {
    const limit = quiz.TimeLimit ? quiz.TimeLimit * 60 : null;
    setResult(null);
    setError('');
    setSecondsLeft(limit);
    setAttempt({ deadline: limit && Date.now() + limit * 1000, answers: {} });
  };

  const reset = () => setResult(null);

  const answer = (questionId, option) =>
    setAttempt((current) => ({ ...current, answers: { ...current.answers, [questionId]: option } }));

  return { attempt, secondsLeft, isTimeUp, result, isSubmitting, error, start, reset, answer, submit };
}
