import { Link } from 'react-router-dom';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2 rounded focus-visible:outline-white">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xl font-bold text-primary"
      >
        N
      </span>
      <span className="text-2xl font-bold text-white">NexLern</span>
    </Link>
  );
}
