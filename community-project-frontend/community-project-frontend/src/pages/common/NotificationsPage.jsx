import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, Eye, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import Button from '../../components/common/Button';
import FilterDropdown from '../../components/common/FilterDropdown';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import FormInput from '../../components/forms/FormInput';
import { useAuth } from '../../hooks/useAuth';
import { notificationService } from '../../services/notificationService';
import { userService } from '../../services/userService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

const TYPE_BADGES = {
  note_approved: 'bg-emerald-50 text-emerald-700',
  note_rejected: 'bg-rose-50 text-rose-700',
  new_note: 'bg-indigo-50 text-indigo-700',
  comment: 'bg-sky-50 text-sky-700',
  general: 'bg-slate-100 text-slate-700',
};

export default function NotificationsPage() {
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isReadFilter, setIsReadFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [acting, setActing] = useState(false);

  // Admin create notification state
  const [createOpen, setCreateOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [createForm, setCreateForm] = useState({
    userId: '',
    title: '',
    message: '',
    notificationType: 'general',
  });
  const [creating, setCreating] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await notificationService.getMyNotifications({
        page,
        limit: 10,
        isRead: isReadFilter || undefined,
        notificationType: typeFilter || undefined,
      });
      setNotifications(res?.data?.notifications || []);
      setUnreadCount(res?.data?.unreadCount ?? 0);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch notifications'));
    } finally {
      setLoading(false);
    }
  }, [page, isReadFilter, typeFilter]);

  useEffect(() => {
    let active = true;
    notificationService
      .getMyNotifications({
        page,
        limit: 10,
        isRead: isReadFilter || undefined,
        notificationType: typeFilter || undefined,
      })
      .then((res) => {
        if (!active) return;
        setNotifications(res?.data?.notifications || []);
        setUnreadCount(res?.data?.unreadCount ?? 0);
        setPagination(res?.data?.pagination || null);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to fetch notifications'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, isReadFilter, typeFilter]);

  const handleOpenCreateModal = () => {
    setCreateOpen(true);
    if (isAdmin && users.length === 0) {
      userService
        .getAllUsers({ limit: 100 })
        .then((res) => setUsers(res?.data?.users || []))
        .catch(() => {});
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    if (!createForm.userId || !createForm.title.trim() || !createForm.message.trim()) {
      toast.error('Recipient, title, and message are required');
      return;
    }
    setCreating(true);
    try {
      await notificationService.createNotification({
        userId: createForm.userId,
        title: createForm.title.trim(),
        message: createForm.message.trim(),
        notificationType: createForm.notificationType,
      });
      toast.success('Notification sent');
      setCreateOpen(false);
      setCreateForm({
        userId: '',
        title: '',
        message: '',
        notificationType: 'general',
      });
      fetchNotifications();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to send notification'));
    } finally {
      setCreating(false);
    }
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await notificationService.getNotificationById(id);
      setDetailItem(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load notification'));
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markNotificationAsRead(id);
      toast.success('Marked as read');
      fetchNotifications();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to mark as read'));
    }
  };

  const handleMarkAllRead = async () => {
    setActing(true);
    try {
      await notificationService.markAllNotificationsAsRead();
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to mark all as read'));
    } finally {
      setActing(false);
    }
  };

  const handleDeleteOne = async () => {
    if (!deleteTarget) return;
    setActing(true);
    try {
      await notificationService.deleteNotification(deleteTarget._id);
      toast.success('Notification deleted');
      setDeleteTarget(null);
      fetchNotifications();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete notification'));
    } finally {
      setActing(false);
    }
  };

  const handleDeleteAll = async () => {
    setActing(true);
    try {
      await notificationService.deleteAllNotifications();
      toast.success('All notifications deleted');
      setDeleteAllOpen(false);
      fetchNotifications();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete notifications'));
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardLayout title="Notifications">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Notifications{' '}
              <span className="ml-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {unreadCount} unread
              </span>
            </h2>
            <p className="text-sm text-slate-500">
              Stay updated on note approvals, uploads, and announcements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <Button size="sm" onClick={handleOpenCreateModal}>
                <Plus className="h-4 w-4" />
                Send Notification
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="secondary"
              disabled={unreadCount === 0 || acting}
              onClick={handleMarkAllRead}
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>
            <Button
              size="sm"
              variant="danger"
              disabled={notifications.length === 0 || acting}
              onClick={() => setDeleteAllOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Clear All
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <FilterDropdown
            value={isReadFilter}
            onChange={(val) => {
              setIsReadFilter(val);
              setPage(1);
            }}
            placeholder="All Statuses"
            options={[
              { value: 'false', label: 'Unread Only' },
              { value: 'true', label: 'Read Only' },
            ]}
            className="w-full sm:w-48"
          />
          <FilterDropdown
            value={typeFilter}
            onChange={(val) => {
              setTypeFilter(val);
              setPage(1);
            }}
            placeholder="All Types"
            options={[
              { value: 'note_approved', label: 'Note Approved' },
              { value: 'note_rejected', label: 'Note Rejected' },
              { value: 'new_note', label: 'New Note' },
              { value: 'comment', label: 'Comment' },
              { value: 'general', label: 'General' },
            ]}
            className="w-full sm:w-52"
          />
        </div>

        {error ? (
          <ErrorMessage message={error} onRetry={fetchNotifications} />
        ) : null}

        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading notifications..." />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You're all caught up! New notifications will appear here."
          />
        ) : (
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {notifications.map((item) => (
              <li
                key={item._id}
                className={`flex flex-col justify-between gap-4 p-5 transition sm:flex-row sm:items-center ${
                  item.isRead ? 'bg-white' : 'bg-indigo-50/40'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead ? (
                      <span className="h-2 w-2 rounded-full bg-indigo-600" />
                    ) : null}
                    <h3 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                        TYPE_BADGES[item.notificationType] || TYPE_BADGES.general
                      }`}
                    >
                      {String(item.notificationType || 'general').replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{item.message}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleViewDetail(item._id)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                    title="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  {!item.isRead ? (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item._id)}
                      className="rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-100"
                      title="Mark as read"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete notification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* View Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        title="Notification Details"
        onClose={() => setDetailItem(null)}
      >
        {detailItem ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                  TYPE_BADGES[detailItem.notificationType] || TYPE_BADGES.general
                }`}
              >
                {String(detailItem.notificationType || 'general').replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-400">
                {formatDate(detailItem.createdAt)}
              </span>
            </div>
            <h4 className="text-base font-semibold text-slate-900">
              {detailItem.title}
            </h4>
            <p className="text-slate-600">{detailItem.message}</p>
          </div>
        ) : null}
      </Modal>

      {/* Admin Send Notification Modal */}
      <Modal
        open={createOpen}
        title="Send Notification"
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={handleCreateNotification} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Recipient<span className="ml-0.5 text-rose-500">*</span>
            </label>
            <select
              value={createForm.userId}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, userId: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            >
              <option value="">Select user</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.fullname} (@{u.username}) — {u.role}
                </option>
              ))}
            </select>
          </div>

          <FormInput
            id="notif-title"
            name="title"
            label="Title"
            value={createForm.title}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, title: e.target.value }))
            }
            placeholder="Notification title"
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Type
            </label>
            <select
              value={createForm.notificationType}
              onChange={(e) =>
                setCreateForm((prev) => ({
                  ...prev,
                  notificationType: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="general">General</option>
              <option value="note_approved">Note Approved</option>
              <option value="note_rejected">Note Rejected</option>
              <option value="new_note">New Note</option>
              <option value="comment">Comment</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Message<span className="ml-0.5 text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={createForm.message}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, message: e.target.value }))
              }
              placeholder="Write notification message..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => setCreateOpen(false)}
              disabled={creating}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Send
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Notification?"
        message="Are you sure you want to delete this notification?"
        confirmText="Delete"
        loading={acting}
        onConfirm={handleDeleteOne}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmationModal
        open={deleteAllOpen}
        title="Clear All Notifications?"
        message="This will permanently delete all of your notifications."
        confirmText="Clear All"
        loading={acting}
        onConfirm={handleDeleteAll}
        onCancel={() => setDeleteAllOpen(false)}
      />
    </DashboardLayout>
  );
}
