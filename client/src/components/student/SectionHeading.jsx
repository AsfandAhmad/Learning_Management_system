import Icon from '../ui/Icon';

/** `icon` is an Icon name; `children` is a control shown at the end of the row. */
export default function SectionHeading({ title, icon, children }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2.5 text-xl font-bold text-text-dark">
        <Icon name={icon} className="h-6 w-6 shrink-0 text-accent" />
        {title}
      </h2>
      {children}
    </div>
  );
}
