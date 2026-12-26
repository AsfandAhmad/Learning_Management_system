/** `options`: [{ value, label, count }]. An empty value stands for every status. */
export default function StatusFilter({ options, value, onChange }) {
  return (
    <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              isActive
                ? 'border-primary bg-primary text-white'
                : 'border-border-strong bg-surface-input text-text-dark hover:border-primary hover:bg-primary-light'
            }`}
          >
            {option.label} <span className="ml-1 font-normal">{option.count}</span>
          </button>
        );
      })}
    </div>
  );
}
