import useDocumentTitle from '../hooks/useDocumentTitle';

/** Centred card for the login and registration pages. PublicLayout supplies the header and footer. */
export default function AuthLayout({ title, subtitle, children }) {
  useDocumentTitle(title);

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-border bg-surface-card p-6 shadow-lg sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-extrabold text-primary sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-text-muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
