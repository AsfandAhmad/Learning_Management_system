import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import FilteredList from '../../components/admin/FilteredList';
import PersonCell from '../../components/admin/PersonCell';
import StatusBadge from '../../components/admin/StatusBadge';
import StudentDetailsModal from '../../components/admin/StudentDetailsModal';
import { formatDate } from '../../utils/format';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';

const STATUSES = ['Active', 'Blocked'];
const SEARCH_FIELDS = ['FullName', 'Email'];

const TOUR = [
  {
    target: '[data-tour="search"]',
    title: 'Find a student',
    text: 'Search by name or email.',
  },
  {
    target: '[data-tour="status"]',
    title: 'Pick a status',
    text: 'See everyone, only active students, or only those who are blocked.',
  },
  {
    target: '[data-tour="student-actions"]',
    title: 'View or block',
    text: 'View shows the courses and progress of a student. Block stops them from logging in and keeps their work.',
  },
];

const columnsFor = ({ onView, onChangeStatus }) => [
  { label: 'Name', render: (student) => <PersonCell name={student.FullName} email={student.Email} /> },
  { label: 'Status', render: (student) => <StatusBadge status={student.Status} /> },
  { label: 'Enrollments', render: (student) => student.EnrollmentCount },
  { label: 'Registered', render: (student) => formatDate(student.CreatedAt) },
  {
    label: 'Actions',
    hideLabel: true,
    render: (student) => (
      <div data-tour="student-actions" className="flex gap-2 lg:justify-end">
        <Button size="sm" variant="outline" aria-label={`View ${student.FullName}`} onClick={() => onView(student)}>
          View
        </Button>
        {student.Status === 'Blocked' ? (
          <Button size="sm" aria-label={`Unblock ${student.FullName}`} onClick={() => onChangeStatus(student)}>
            Unblock
          </Button>
        ) : (
          <Button
            size="sm"
            variant="danger"
            aria-label={`Block ${student.FullName}`}
            onClick={() => onChangeStatus(student)}
          >
            Block
          </Button>
        )}
      </div>
    ),
  },
];

export default function Students() {
  useTour('admin-students', TOUR);
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(async () => (await adminAPI.getAllStudents()).data.students);
  const [viewed, setViewed] = useState(null);
  const [changing, setChanging] = useState(null);
  const [saving, setSaving] = useState(false);
  const isBlocked = changing?.Status === 'Blocked';

  const changeStatus = async () => {
    setSaving(true);
    try {
      await adminAPI.setStudentStatus(changing.StudentID, isBlocked ? 'Active' : 'Blocked');
      toast.success(`${changing.FullName} was ${isBlocked ? 'unblocked' : 'blocked'}`);
      setChanging(null);
      reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Could not change the status. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Students" subtitle="View student accounts and control access" />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <FilteredList
          rows={data}
          noun="student"
          statuses={STATUSES}
          searchFields={SEARCH_FIELDS}
          searchHint="Name or email"
          columns={columnsFor({ onView: setViewed, onChangeStatus: setChanging })}
          rowKey="StudentID"
          emptyIcon="user"
          emptyText="Students will appear here once they register."
        />
      )}

      {viewed && <StudentDetailsModal student={viewed} onClose={() => setViewed(null)} />}
      <ConfirmDialog
        isOpen={Boolean(changing)}
        title={`${isBlocked ? 'Unblock' : 'Block'} ${changing?.FullName}?`}
        message={
          isBlocked
            ? 'They will be able to log in again. Their enrollments and progress were kept.'
            : 'They will not be able to log in. Their enrollments and progress are kept.'
        }
        confirmLabel={isBlocked ? 'Unblock' : 'Block'}
        variant={isBlocked ? 'primary' : 'danger'}
        loading={saving}
        onConfirm={changeStatus}
        onClose={() => setChanging(null)}
      />
    </>
  );
}
