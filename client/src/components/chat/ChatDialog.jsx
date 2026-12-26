import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import RobotFox from '../art/RobotFox';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Modal from '../ui/Modal';
import { quickQuestions } from './answers';

const MAX_QUESTION_LENGTH = 200;

function Message({ message, onNavigate }) {
  const { from, text, link } = message;

  if (from === 'user') {
    return (
      <li className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-xl rounded-br-none bg-primary px-4 py-2.5 text-white">
          <span className="sr-only">You: </span>
          {text}
        </p>
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3">
      <RobotFox className="mt-1 h-9 w-9 shrink-0" />
      <div className="min-w-0 max-w-[85%] rounded-xl rounded-tl-none border border-primary bg-surface-raised px-4 py-2.5 text-text-dark">
        <p className="break-words">
          <span className="sr-only">Help fox: </span>
          {text}
        </p>
        {link && (
          <Link
            to={link.to}
            onClick={onNavigate}
            className="mt-2 inline-flex items-center gap-1 rounded font-semibold text-link underline"
          >
            {link.label}
            <Icon name="chevron-right" className="h-4 w-4" />
          </Link>
        )}
      </div>
    </li>
  );
}

function QuestionForm({ onAsk }) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!question.trim()) return;
    onAsk(question.trim());
    setQuestion('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full gap-3">
      <input
        type="text"
        aria-label="Your question"
        placeholder="Type your question"
        autoComplete="off"
        autoFocus
        maxLength={MAX_QUESTION_LENGTH}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-border-strong bg-surface-input px-4 py-2.5 text-text-dark placeholder:text-text-light"
      />
      <Button type="submit">Ask</Button>
    </form>
  );
}

/** `messages` are { id, from: 'user' | 'fox', text, link? }. */
export default function ChatDialog({ role, messages, onAsk, onPick, onClose }) {
  const logRef = useRef(null);

  useEffect(() => {
    // Shows the newest question together with the start of its answer.
    logRef.current.lastElementChild.previousElementSibling?.scrollIntoView({ block: 'start' });
  }, [messages]);

  return (
    <Modal isOpen title="NexLern help" onClose={onClose} footer={<QuestionForm onAsk={onAsk} />}>
      <ul ref={logRef} role="log" aria-label="Conversation" className="space-y-4">
        {messages.map((message) => (
          <Message key={message.id} message={message} onNavigate={onClose} />
        ))}
      </ul>
      <div className="mt-6">
        <h3 className="mb-2 text-sm font-semibold text-text-muted">Quick questions</h3>
        <ul className="flex flex-wrap gap-2">
          {quickQuestions(role).map((answer) => (
            <li key={answer.id}>
              <Button variant="outline" size="sm" className="text-left" onClick={() => onPick(answer)}>
                {answer.question}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
