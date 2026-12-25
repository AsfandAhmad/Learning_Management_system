import { teacherAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, requiredText } from '../../utils/validation';

const validate = (values) =>
  collectErrors({
    fullName: requiredText(values.fullName, 'Full name', 100),
    qualification: values.qualification.trim().length > 1000 && 'Qualification must be at most 1000 characters',
    bio: values.bio.trim().length > 5000 && 'Bio must be at most 5000 characters',
  });

export default function ProfileForm({ profile }) {
  const { updateUser } = useAuth();
  const toast = useToast();
  const { field, formError, saving, handleSubmit } = useForm({
    initial: {
      fullName: profile.FullName ?? '',
      qualification: profile.Qualification ?? '',
      bio: profile.Bio ?? '',
    },
    validate,
    onSubmit: async (values) => {
      const FullName = values.fullName.trim();
      await teacherAPI.updateProfile({
        FullName,
        Qualification: values.qualification.trim() || null,
        Bio: values.bio.trim() || null,
      });
      updateUser({ fullName: FullName });
      toast.success('Profile saved');
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormError message={formError} />
      <Input label="Full name" required autoComplete="name" {...field('fullName')} />
      <Input label="Email" type="email" value={profile.Email} readOnly disabled hint="Your email cannot be changed." />
      <Input label="Qualification" placeholder="MSc Computer Science" {...field('qualification')} />
      <Textarea label="Bio" rows={5} hint="Shown to students on your course pages" {...field('bio')} />
      <FormActions submitLabel="Save profile" saving={saving} />
    </form>
  );
}
