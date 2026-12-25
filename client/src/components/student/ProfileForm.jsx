import { useState } from 'react';
import { studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FormActions from '../ui/FormActions';
import Input from '../ui/Input';

export default function ProfileForm({ profile }) {
  const { updateUser } = useAuth();
  const toast = useToast();
  const [fullName, setFullName] = useState(profile.FullName);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = fullName.trim();
    if (!name) {
      setError('Enter your full name.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await studentAPI.updateProfile({ FullName: name });
      setFullName(name);
      updateUser({ fullName: name });
      toast.success('Profile saved.');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save your profile.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Input
        label="Full name"
        required
        autoComplete="name"
        maxLength={100}
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        error={error}
      />
      <Input label="Email" type="email" value={profile.Email} disabled hint="Your email is your login and cannot be changed." />
      <FormActions submitLabel="Save changes" saving={isSaving} />
    </form>
  );
}
