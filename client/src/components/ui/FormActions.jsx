import Button from './Button';
import useModal from '../../hooks/useModal';

/** Inside a Modal, Cancel asks before it throws away unsaved input. */
export default function FormActions({ submitLabel, saving, onCancel, cancelLabel = 'Cancel' }) {
  const modal = useModal();

  return (
    <div className="mt-6 flex flex-wrap justify-end gap-3">
      {onCancel && (
        <Button variant="secondary" onClick={() => (modal ? modal.guard(onCancel) : onCancel())} disabled={saving}>
          {cancelLabel}
        </Button>
      )}
      <Button type="submit" loading={saving}>
        {submitLabel}
      </Button>
    </div>
  );
}
