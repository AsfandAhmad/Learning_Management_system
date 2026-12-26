import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import RobotFox from '../art/RobotFox';
import ChatDialog from './ChatDialog';
import { findAnswer, replyWith } from './answers';

const GREETING = {
  id: 0,
  from: 'fox',
  text: 'Hello! Ask me how to use NexLern, or pick a question below.',
};

function RoleChatbot({ role }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);

  const addExchange = (question, reply) =>
    setMessages((current) => [
      ...current,
      { id: current.length, from: 'user', text: question },
      { ...reply, id: current.length + 1, from: 'fox' },
    ]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open help chat"
        aria-haspopup="dialog"
        title="Help"
        className="neon-border fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-surface-card transition-transform hover:scale-105 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16 print:hidden"
      >
        <RobotFox className="h-8 w-8 sm:h-11 sm:w-11" />
      </button>
      {isOpen && (
        <ChatDialog
          role={role}
          messages={messages}
          onAsk={(question) => addExchange(question, findAnswer(question, role))}
          onPick={(answer) => addExchange(answer.question, replyWith(answer, role))}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

/** Help button at the bottom right with a chat of ready-made answers. Changing accounts starts a new chat. */
export default function Chatbot() {
  const { user } = useAuth();
  return <RoleChatbot key={user?.role ?? 'guest'} role={user?.role ?? 'guest'} />;
}
