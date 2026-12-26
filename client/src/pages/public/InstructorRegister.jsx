import { useEffect, useRef, useState } from 'react';
import { authAPI } from '../../api/services';
import AccountPage from '../../components/public/AccountPage';
import { REGISTER_TOUR } from '../../components/public/accountTour';
import RegistrationForm from '../../components/public/RegistrationForm';
import { validateInstructorRegistration } from '../../components/public/accountValidation';
import useAccountForm from '../../components/public/useAccountForm';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import useTour from '../../components/tour/useTour';

const INITIAL_VALUES = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  qualification: '',
  bio: '',
  cv: null,
  acceptTerms: false,
};

function toFormData({ fullName, email, password, qualification, bio, cv }) {
  const formData = new FormData();
  Object.entries({ fullName, email, password, qualification, bio }).forEach(([name, value]) => {
    formData.append(name, value);
  });
  if (cv) formData.append('cv', cv);
  return formData;
}

function ApplicationReceived({ email }) {
  const message = useRef(null);

  // Replaces a long form, so bring the reader (and screen readers) to the result.
  useEffect(() => {
    window.scrollTo(0, 0);
    message.current.focus({ preventScroll: true });
  }, []);

  return (
    <AccountPage role="instructor" title="Application received">
      <div ref={message} tabIndex={-1} className="focus:outline-none">
        <span className="mb-4 inline-flex rounded-full bg-success-light p-3 text-success">
          <Icon name="check-circle" className="h-8 w-8" />
        </span>
        <p className="text-text-dark">
          Your instructor account is waiting for an administrator to approve it. You cannot log in until then.
        </p>
        <p className="mt-3 break-words text-sm text-text-muted">
          NexLern does not send emails, so check back by logging in as {email}. The login page will tell you if your
          application is still pending or was rejected.
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button to="/instructor/login">Go to instructor login</Button>
        <Button to="/courses" variant="outline">
          Browse courses
        </Button>
      </div>
    </AccountPage>
  );
}

export default function InstructorRegister() {
  useTour('instructor-register', REGISTER_TOUR);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const form = useAccountForm({
    initialValues: INITIAL_VALUES,
    validate: validateInstructorRegistration,
    failureMessage: 'Could not send your application. Please try again.',
    onSubmit: async (values) => {
      await authAPI.registerTeacher(toFormData(values));
      setSubmittedEmail(values.email.trim());
    },
  });

  if (submittedEmail) return <ApplicationReceived email={submittedEmail} />;

  const { errors, handleChange, fieldProps } = form;

  return (
    <AccountPage role="instructor" title="Apply to teach" subtitle="An administrator reviews every application before you can log in">
      <RegistrationForm form={form} submitLabel="Send application" loginPath="/instructor/login">
        <Input
          label="Qualification"
          maxLength={1000}
          hint="For example, MSc Computer Science"
          {...fieldProps('qualification')}
        />
        <Textarea
          label="About you"
          maxLength={5000}
          hint="Shown to students on your course pages"
          {...fieldProps('bio')}
        />
        <Input
          label="CV"
          type="file"
          name="cv"
          accept=".pdf,.doc,.docx"
          hint="Optional. PDF, DOC or DOCX, up to 5 MB. Only administrators and you can open it."
          error={errors.cv}
          onChange={handleChange}
        />
      </RegistrationForm>
    </AccountPage>
  );
}
