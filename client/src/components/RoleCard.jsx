import Button from './ui/Button';
import Card from './ui/Card';
import Icon from './ui/Icon';

export default function RoleCard({ title, icon, steps, cta, to, variant = 'primary' }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-primary-light p-3 text-primary">
          <Icon name={icon} className="h-6 w-6" />
        </span>
        <h3 className="text-xl font-bold text-text-dark">{title}</h3>
      </div>
      <ol className="my-5 flex-1 list-decimal space-y-2 pl-5 text-text-muted">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <Button to={to} variant={variant} fullWidth>
        {cta}
      </Button>
    </Card>
  );
}
