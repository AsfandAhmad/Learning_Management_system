import PageHeader from '../ui/PageHeader';

export function DraftNotice() {
  return (
    <p className="mb-6 rounded-lg border border-warning bg-warning-light p-4 text-sm text-warning">
      <strong>Draft.</strong> This text describes how the software works. The site owner must review and complete it
      before relying on it. It is not legal advice.
    </p>
  );
}

/** `sections`: [{ title, items: [string] }] */
export default function TextPage({ title, subtitle, notice, sections, children }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader title={title} subtitle={subtitle} />
      {notice}
      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 text-xl font-bold text-text-dark">{section.title}</h2>
            <ul className="list-disc space-y-2 pl-5 text-text-dark">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {children}
    </div>
  );
}
