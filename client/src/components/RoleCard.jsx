import Button from './ui/Button';
import Card from './ui/Card';
import Icon from './ui/Icon';

export default function RoleCard({ title, icon, steps, cta, to, variant = 'primary' }) {
  return (
    <Card className="flex h-full flex-col sm:p-8!">
      <div className="flex items-center gap-4">
        <span className="rounded-xl bg-primary-light p-3 text-link">
          <Icon name={icon} className="h-7 w-7" />
        </span>
        <h3 className="text-2xl font-bold text-text-dark">{title}</h3>
      </div>
      <ol className="my-7 flex-1 space-y-4">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary text-sm font-bold text-link"
            >
              {index + 1}
            </span>
            <span className="pt-1 text-text-dark">{step}</span>
          </li>
        ))}
      </ol>
      <Button to={to} variant={variant} size="lg" fullWidth>
        {cta}
      </Button>
    </Card>
  );
}
