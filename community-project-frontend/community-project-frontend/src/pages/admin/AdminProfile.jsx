import DashboardLayout from '../../layouts/DashboardLayout';
import ProfileSettings from '../../components/forms/ProfileSettings';

export default function AdminProfile() {
  return (
    <DashboardLayout title="Admin Profile">
      <ProfileSettings />
    </DashboardLayout>
  );
}
