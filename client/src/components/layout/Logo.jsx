import { Link } from 'react-router-dom';

export default function Logo({ to = '/', onClick }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-2 rounded">
      <span
        aria-hidden="true"
        className="neon-border flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xl font-bold text-white"
      >
        N
      </span>
      <span className="text-glow text-2xl font-bold text-text-dark">NexLern</span>
    </Link>
  );
}
