import PageHeader from '../ui/PageHeader';

const toId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function DraftNotice() {
  return (
    <p className="mb-6 rounded-xl border border-warning bg-warning-light p-4 text-sm text-warning">
      <strong>Draft.</strong> This text describes how the software works. The site owner must review and complete it
      before relying on it. It is not legal advice.
    </p>
  );
}

/** `sections`: [{ title, items: [string] }] */
export default function TextPage({ title, subtitle, notice, sections }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      <PageHeader title={title} subtitle={subtitle} />
      {notice}
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="On this page" data-tour="text-contents" className="glass rounded-xl p-4 lg:sticky lg:top-24">
          <h2 className="px-3 font-bold text-text-dark">On this page</h2>
          <ul className="mt-2">
            {sections.map((section) => (
              <li key={section.title}>
                <a
                  href={`#${toId(section.title)}`}
                  className="block rounded-lg px-3 py-2 text-sm text-text-muted hover:bg-primary-light hover:text-text-dark"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div data-tour="text-body" className="space-y-5">
          {sections.map((section) => (
            <section key={section.title} id={toId(section.title)} className="glass scroll-mt-4 rounded-xl p-5 sm:p-8">
              <h2 className="mb-4 text-xl font-bold text-text-dark sm:text-2xl">{section.title}</h2>
              <ul className="max-w-[70ch] list-disc space-y-3 pl-5 text-text-dark marker:text-link">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
