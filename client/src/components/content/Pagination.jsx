import Button from '../ui/Button';

export default function Pagination({ page, limit, total, onChange }) {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      <Button
        variant="secondary"
        size="sm"
        icon="chevron-left"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </Button>
      <span className="text-sm text-text-muted">
        Page {page} of {pages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        icon="chevron-right"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
