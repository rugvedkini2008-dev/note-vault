import { useState } from 'react';
import { AtSign, KeyRound, Lock, Save, User } from 'lucide-react';
import toast from 'react-hot-toast';
import ProfileCard from '../common/ProfileCard';
import FormInput from './FormInput';
import Button from '../common/Button';
import ErrorMessage from '../common/ErrorMessage';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../utils/errorHandler';

export default function ProfileSettings() {
  const { user, updateProfile } = useAuth();

  const [profileForm, setProfileForm] = useState({
    fullname: user?.fullname || '',
    username: user?.username || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileApiError, setProfileApiError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordApiError, setPasswordApiError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileApiError('');
    const errors = {};
    const fullname = profileForm.fullname.trim();
    const username = profileForm.username.trim().toLowerCase();

    if (!fullname) errors.fullname = 'Full name is required';
    if (!username) errors.username = 'Username is required';
    else if (username.length < 3 || username.length > 30) {
      errors.username = 'Username must be between 3 and 30 characters';
    }

    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      await updateProfile({ fullname, username });
      toast.success('Profile updated successfully');
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to update profile');
      setProfileApiError(msg);
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordApiError('');
    const errors = {};

    if (!passwordForm.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    if (!passwordForm.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passwordForm.newPassword.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters';
    }
    if (passwordForm.confirmNewPassword !== passwordForm.newPassword) {
      errors.confirmNewPassword = 'Passwords do not match';
    }

    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to change password');
      setPasswordApiError(msg);
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <ProfileCard user={user} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Update Profile */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-slate-900">
              Edit Profile Information
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Update your display name and username.
            </p>
          </div>

          {profileApiError ? (
            <div className="mb-4">
              <ErrorMessage title="Update failed" message={profileApiError} />
            </div>
          ) : null}

          <form onSubmit={handleProfileSubmit} className="space-y-4" noValidate>
            <FormInput
              id="profile-fullname"
              name="fullname"
              label="Full Name"
              value={profileForm.fullname}
              onChange={(e) =>
                setProfileForm((prev) => ({ ...prev, fullname: e.target.value }))
              }
              icon={User}
              error={profileErrors.fullname}
              required
            />

            <FormInput
              id="profile-username"
              name="username"
              label="Username"
              value={profileForm.username}
              onChange={(e) =>
                setProfileForm((prev) => ({ ...prev, username: e.target.value }))
              }
              icon={AtSign}
              error={profileErrors.username}
              required
            />

            <Button type="submit" loading={savingProfile}>
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-slate-900">
              Change Password
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Keep your account secure with a strong password.
            </p>
          </div>

          {passwordApiError ? (
            <div className="mb-4">
              <ErrorMessage title="Password change failed" message={passwordApiError} />
            </div>
          ) : null}

          <form onSubmit={handlePasswordSubmit} className="space-y-4" noValidate>
            <FormInput
              id="currentPassword"
              name="currentPassword"
              label="Current Password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
              icon={Lock}
              error={passwordErrors.currentPassword}
              showPasswordToggle
              required
            />

            <FormInput
              id="newPassword"
              name="newPassword"
              label="New Password"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
              }
              icon={KeyRound}
              error={passwordErrors.newPassword}
              showPasswordToggle
              required
            />

            <FormInput
              id="confirmNewPassword"
              name="confirmNewPassword"
              label="Confirm New Password"
              type="password"
              value={passwordForm.confirmNewPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  confirmNewPassword: e.target.value,
                }))
              }
              icon={KeyRound}
              error={passwordErrors.confirmNewPassword}
              showPasswordToggle
              required
            />

            <Button type="submit" variant="secondary" loading={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
