/** Decorative: the full name is always printed beside it. */
export default function Initials({ name, large = false }) {
  const words = name.trim().split(/\s+/);
  const letters = [words[0], words.length > 1 && words.at(-1)].filter(Boolean).map((word) => word[0]);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-primary bg-primary-light font-bold uppercase text-link ${
        large ? 'h-16 w-16 text-2xl' : 'h-10 w-10 text-sm'
      }`}
    >
      {letters.join('')}
    </span>
  );
}
