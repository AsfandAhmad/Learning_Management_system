import Initials from '../teacher/Initials';

export default function PersonCell({ name, email }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Initials name={name} />
      <div className="min-w-0">
        <span className="block break-words font-semibold text-text-dark">{name}</span>
        <span className="block break-all text-text-muted">{email}</span>
      </div>
    </div>
  );
}
