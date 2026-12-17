import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Download,
  FileText,
  FolderOpen,
  Layers,
  ShieldCheck,
  Tag,
  User,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: null,
    totalDepartments: null,
    totalSemesters: null,
    totalSubjects: null,
    totalNotes: null,
    totalDownloads: null,
    recentNotes: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await dashboardService.getAdminDashboardData();
      setStats(data);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError('');
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    let active = true;
    dashboardService
      .getAdminDashboardData()
      .then((data) => {
        if (!active) return;
        setStats(data);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load admin statistics.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Administrator
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                Welcome, {user?.fullname || user?.username}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                System overview for DBATU VAULT  ({user?.email})
              </p>
            </div>
            <Link
              to="/admin/profile"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20 sm:self-auto"
            >
              <User className="h-4 w-4" />
              Admin Profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {error ? (
          <ErrorMessage
            title="Could not load admin statistics"
            message={error}
            onRetry={handleRetry}
          />
        ) : null}

        {/* Statistics Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Users"
            value={stats.totalUsers}
            icon={Users}
            tone="indigo"
            loading={loading}
          />
          <StatCard
            label="Total Departments"
            value={stats.totalDepartments}
            icon={Building2}
            tone="sky"
            loading={loading}
          />
          <StatCard
            label="Total Semesters"
            value={stats.totalSemesters}
            icon={Layers}
            tone="violet"
            loading={loading}
          />
          <StatCard
            label="Total Subjects"
            value={stats.totalSubjects}
            icon={BookOpen}
            tone="emerald"
            loading={loading}
          />
          <StatCard
            label="Total Uploaded Notes"
            value={stats.totalNotes}
            icon={FileText}
            tone="indigo"
            loading={loading}
          />
          <StatCard
            label="Total Downloads"
            value={stats.totalDownloads}
            icon={Download}
            tone="emerald"
            loading={loading}
          />
        </section>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Uploaded Notes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Recent Uploaded Notes
                </h3>
                <p className="text-xs text-slate-500">
                  Latest notes uploaded to the platform
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Latest 5
              </span>
            </div>

            {loading ? (
              <div className="py-10">
                <LoadingSpinner label="Loading recent notes..." />
              </div>
            ) : stats.recentNotes.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title="No notes uploaded yet"
                description="Uploaded notes from students and faculty will appear here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {stats.recentNotes.map((note) => (
                  <li
                    key={note._id}
                    className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {note.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {note.subjectId?.subjectName || 'General'} • Uploaded{' '}
                        {formatDate(note.createdAt)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-500">
                      {note.downloadCount ?? 0} downloads
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Quick Navigation */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-semibold text-slate-900">
              Quick Navigation
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Administrative shortcuts
            </p>

            <div className="mt-4 space-y-2.5">
              <Link
                to="/admin/users"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      User Management
                    </p>
                    <p className="text-xs text-slate-500">
                      Manage students &amp; staff accounts
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>

              <Link
                to="/admin/departments"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Academic Management
                    </p>
                    <p className="text-xs text-slate-500">
                      Departments, semesters &amp; subjects
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>

              <Link
                to="/admin/categories"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <Tag className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Category Management
                    </p>
                    <p className="text-xs text-slate-500">
                      Organize note categories
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>

              <Link
                to="/admin/notes"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Notes Management
                    </p>
                    <p className="text-xs text-slate-500">
                      Manage &amp; review uploaded notes
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>

              <Link
                to="/admin/notifications"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Notifications
                    </p>
                    <p className="text-xs text-slate-500">
                      View &amp; send platform alerts
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>

              <Link
                to="/admin/profile"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Admin Profile
                    </p>
                    <p className="text-xs text-slate-500">
                      Account &amp; password settings
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
