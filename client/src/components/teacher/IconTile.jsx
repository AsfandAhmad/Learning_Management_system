import Icon from '../ui/Icon';

export default function IconTile({ name }) {
  return (
    <span className="shrink-0 rounded-lg bg-primary-light p-2 text-link">
      <Icon name={name} />
    </span>
  );
}
