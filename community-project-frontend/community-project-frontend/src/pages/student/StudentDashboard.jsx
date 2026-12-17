import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Download,
  FileText,
  FolderOpen,
  FolderUp,
  History,
  Upload,
  User,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, formatFileSize } from '../../utils/helpers';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAvailableNotes: null,
    totalDownloads: null,
    totalMyUploads: null,
    totalBookmarks: null,
    unreadNotifications: null,
    recentNotes: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await dashboardService.getStudentDashboardData();
      setStats({
        totalAvailableNotes: data.totalAvailableNotes,
        totalDownloads: data.totalDownloads,
        totalMyUploads: data.totalMyUploads,
        totalBookmarks: data.totalBookmarks,
        unreadNotifications: data.unreadNotifications,
        recentNotes: data.recentNotes,
      });
      if (data.errors.notes && data.errors.downloads) {
        setError(
          getApiErrorMessage(data.errors.notes, 'Failed to load dashboard data.')
        );
      } else {
        setError('');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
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
      .getStudentDashboardData()
      .then((data) => {
        if (!active) return;
        setStats({
          totalAvailableNotes: data.totalAvailableNotes,
          totalDownloads: data.totalDownloads,
          totalMyUploads: data.totalMyUploads,
          totalBookmarks: data.totalBookmarks,
          unreadNotifications: data.unreadNotifications,
          recentNotes: data.recentNotes,
        });
        if (data.errors.notes && data.errors.downloads) {
          setError(
            getApiErrorMessage(data.errors.notes, 'Failed to load dashboard data.')
          );
        } else {
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const quickLinks = [
    {
      to: '/student/notes',
      label: 'Browse Notes',
      desc: 'Search & download notes',
      icon: FileText,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      to: '/student/upload',
      label: 'Upload Notes',
      desc: 'Share study material',
      icon: Upload,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      to: '/student/my-notes',
      label: 'My Uploads',
      desc: 'Manage uploaded notes',
      icon: FolderUp,
      tone: 'bg-violet-50 text-violet-600',
    },
    {
      to: '/student/bookmarks',
      label: 'My Bookmarks',
      desc: 'Saved study notes',
      icon: Bookmark,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      to: '/student/downloads',
      label: 'My Downloads',
      desc: 'Download history',
      icon: History,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      to: '/student/notifications',
      label: 'Notifications',
      desc: `${stats.unreadNotifications ?? 0} unread alerts`,
      icon: Bell,
      tone: 'bg-rose-50 text-rose-600',
    },
    {
      to: '/student/profile',
      label: 'My Profile',
      desc: 'Account & password',
      icon: User,
      tone: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <DashboardLayout title="Student Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <section className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-indigo-200 uppercase">
                Student Portal
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                Welcome back, {user?.fullname || user?.username}
              </h2>
              <p className="mt-1 text-sm text-indigo-100">
                Signed in as <span className="font-medium">@{user?.username}</span> ({user?.email})
              </p>
            </div>
            <Link
              to="/student/profile"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition hover:bg-white/25 sm:self-auto"
            >
              <User className="h-4 w-4" />
              View Profile
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {error ? (
          <ErrorMessage
            title="Could not load some dashboard data"
            message={error}
            onRetry={handleRetry}
          />
        ) : null}

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Available Notes"
            value={stats.totalAvailableNotes}
            icon={FileText}
            tone="indigo"
            loading={loading}
          />
          <StatCard
            label="My Uploads"
            value={stats.totalMyUploads}
            icon={FolderUp}
            tone="violet"
            loading={loading}
          />
          <StatCard
            label="My Bookmarks"
            value={stats.totalBookmarks}
            icon={Bookmark}
            tone="amber"
            loading={loading}
          />
          <StatCard
            label="My Downloads"
            value={stats.totalDownloads}
            icon={Download}
            tone="emerald"
            loading={loading}
          />
          <StatCard
            label="Unread Alerts"
            value={stats.unreadNotifications}
            icon={Bell}
            tone="rose"
            loading={loading}
          />
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Notes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Recent Available Notes
                </h3>
                <p className="text-xs text-slate-500">
                  Latest approved study materials
                </p>
              </div>
              <Link
                to="/student/notes"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Browse all
              </Link>
            </div>

            {loading ? (
              <div className="py-10">
                <LoadingSpinner label="Loading recent notes..." />
              </div>
            ) : stats.recentNotes.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title="No notes available yet"
                description="Once approved notes are uploaded to the system, the most recent ones will appear here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {stats.recentNotes.map((note) => (
                  <li
                    key={note._id}
                    className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/student/notes/${note._id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {note.title}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {note.subjectId?.subjectName || 'General'}
                        {note.categoryId?.categoryName
                          ? ` • ${note.categoryId.categoryName}`
                          : ''}
                        {note.fileType ? ` • ${note.fileType.toUpperCase()}` : ''}
                        {note.fileSize ? ` (${formatFileSize(note.fileSize)})` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                      <span>{note.downloadCount ?? 0} downloads</span>
                      <span>{formatDate(note.createdAt)}</span>
                    </div>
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
              Shortcuts for your student workspace
            </p>

            <div className="mt-4 space-y-2">
              {quickLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.tone}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {item.label}
                        </p>
                        <p className="text-xs text-slate-500">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
