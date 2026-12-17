import DashboardLayout from '../../layouts/DashboardLayout';
import ProfileSettings from '../../components/forms/ProfileSettings';

export default function StudentProfile() {
  return (
    <DashboardLayout title="Student Profile">
      <ProfileSettings />
    </DashboardLayout>
  );
}
