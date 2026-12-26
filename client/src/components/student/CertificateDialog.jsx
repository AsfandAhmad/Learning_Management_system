import { createPortal } from 'react-dom';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import DragonCelebration from '../art/DragonCelebration';
import CertificateSheet from './CertificateSheet';

// While the dialog is open, printing the page prints only the certificate.
const PRINT_STYLES = '@media print { body > :not([data-print-certificate]) { display: none !important; } }';

export default function CertificateDialog({ certificate, onClose }) {
  return (
    <>
      <Modal
        isOpen
        title={certificate.CourseTitle}
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button icon="download" onClick={() => window.print()}>
              Print or save as PDF
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <DragonCelebration message={`Well done, ${certificate.StudentName}! You finished the course.`} />
          <CertificateSheet certificate={certificate} />
        </div>
      </Modal>
      {createPortal(
        <div data-print-certificate className="hidden print:block">
          <style>{PRINT_STYLES}</style>
          <CertificateSheet certificate={certificate} />
        </div>,
        document.body
      )}
    </>
  );
}
