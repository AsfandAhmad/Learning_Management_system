import Button from '../ui/Button';

export default function FormActions({ submitLabel, saving, onCancel, cancelLabel = 'Cancel' }) {
  return (
    <div className="mt-6 flex flex-wrap justify-end gap-3">
      {onCancel && (
        <Button variant="secondary" onClick={onCancel} disabled={saving}>
          {cancelLabel}
        </Button>
      )}
      <Button type="submit" loading={saving}>
        {submitLabel}
      </Button>
    </div>
  );
}
