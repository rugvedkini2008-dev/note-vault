import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/helpers';

export default function NotificationBell() {
  const { role } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  const notificationsPath =
    role === 'admin' ? '/admin/notifications' : '/student/notifications';

  const fetchNotifications = useCallback(async (withLoader = false) => {
    if (withLoader) setLoading(true);
    try {
      const res = await notificationService.getMyNotifications({
        page: 1,
        limit: 5,
      });
      setNotifications(res?.data?.notifications || []);
      setUnreadCount(res?.data?.unreadCount ?? 0);
    } catch {
      // Ignore silent background bell fetch errors
    } finally {
      if (withLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    notificationService
      .getMyNotifications({ page: 1, limit: 5 })
      .then((res) => {
        if (!active) return;
        setNotifications(res?.data?.notifications || []);
        setUnreadCount(res?.data?.unreadCount ?? 0);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      fetchNotifications(true);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-semibold text-slate-900">
              Notifications
            </span>
            <span className="text-xs font-medium text-indigo-600">
              {unreadCount} unread
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                You have no notifications yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <li
                    key={n._id}
                    className={`flex items-start justify-between gap-2 px-4 py-3 ${
                      n.isRead ? 'bg-white' : 'bg-indigo-50/40'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {n.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatDate(n.createdAt)}
                      </p>
                    </div>
                    {!n.isRead ? (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(n._id)}
                        className="shrink-0 rounded-md p-1 text-indigo-600 hover:bg-indigo-100"
                        title="Mark as read"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-center">
            <Link
              to={notificationsPath}
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all notifications
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
