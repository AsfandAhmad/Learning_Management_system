/** `action` is a node shown beside the heading. */
export default function HomeSection({ title, subtitle, action, children, ...props }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24" {...props}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-text-dark sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-2 text-text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
