import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import CvModal from '../../components/admin/CvModal';
import FilteredList from '../../components/admin/FilteredList';
import PersonCell from '../../components/admin/PersonCell';
import RejectTeacherModal from '../../components/admin/RejectTeacherModal';
import StatusBadge from '../../components/admin/StatusBadge';
import TeacherDetailsModal from '../../components/admin/TeacherDetailsModal';
import { formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';

const STATUSES = ['Pending', 'Approved', 'Rejected'];
const SEARCH_FIELDS = ['FullName', 'Email', 'Qualification'];

const columnsFor = (onReview) => [
  { label: 'Name', render: (teacher) => <PersonCell name={teacher.FullName} email={teacher.Email} /> },
  { label: 'Qualification', render: (teacher) => teacher.Qualification || '–' },
  { label: 'Status', render: (teacher) => <StatusBadge status={teacher.Status} /> },
  { label: 'CV', render: (teacher) => (teacher.HasCV ? 'Yes' : 'No') },
  { label: 'Courses', render: (teacher) => teacher.CourseCount },
  { label: 'Applied', render: (teacher) => formatDate(teacher.CreatedAt) },
  {
    label: 'Actions',
    hideLabel: true,
    render: (teacher) => (
      <Button
        size="sm"
        variant={teacher.Status === 'Pending' ? 'primary' : 'outline'}
        aria-label={`Review ${teacher.FullName}`}
        onClick={() => onReview(teacher)}
      >
        Review
      </Button>
    ),
  },
];

export default function Teachers() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(async () => (await adminAPI.getAllTeachers()).data.teachers);
  // One dialog at a time: { type: 'details' | 'cv' | 'approve' | 'reject', teacher, fileName? }
  const [dialog, setDialog] = useState(null);
  const [saving, setSaving] = useState(false);

  const close = () => setDialog(null);
  const open = (type, extra) => setDialog(({ teacher }) => ({ type, teacher, ...extra }));

  const save = async (request, successMessage) => {
    setSaving(true);
    try {
      await request();
      toast.success(successMessage);
      close();
      reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not save the decision. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const teacher = dialog?.teacher;
  const approve = () =>
    save(() => adminAPI.approveTeacher(teacher.TeacherID), `${teacher.FullName} can now log in and create courses`);
  const reject = (reason) =>
    save(
      () => adminAPI.rejectTeacher(teacher.TeacherID, reason),
      teacher.Status === 'Approved' ? `Approval withdrawn for ${teacher.FullName}` : `${teacher.FullName} was rejected`
    );

  return (
    <>
      <PageHeader title="Teachers" subtitle="Review applications and manage instructor access" />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <FilteredList
          rows={data}
          noun="teacher"
          statuses={STATUSES}
          searchFields={SEARCH_FIELDS}
          searchHint="Name, email or qualification"
          columns={columnsFor((selected) => setDialog({ type: 'details', teacher: selected }))}
          rowKey="TeacherID"
          emptyText="Instructor applications will appear here."
        />
      )}

      {dialog?.type === 'details' && (
        <TeacherDetailsModal
          teacher={teacher}
          onClose={close}
          onViewCv={(fileName) => open('cv', { fileName })}
          onApprove={() => open('approve')}
          onReject={() => open('reject')}
        />
      )}
      {dialog?.type === 'cv' && (
        <CvModal teacher={teacher} fileName={dialog.fileName} onClose={() => open('details')} />
      )}
      {dialog?.type === 'reject' && (
        <RejectTeacherModal teacher={teacher} saving={saving} onReject={reject} onClose={close} />
      )}
      <ConfirmDialog
        isOpen={dialog?.type === 'approve'}
        title={`Approve ${teacher?.FullName}?`}
        message="They will be able to log in, create courses and publish them."
        confirmLabel="Approve"
        variant="primary"
        loading={saving}
        onConfirm={approve}
        onClose={close}
      />
    </>
  );
}
