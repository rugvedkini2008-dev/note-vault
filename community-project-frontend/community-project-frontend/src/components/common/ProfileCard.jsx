import { AtSign, Calendar, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { formatDate } from '../../utils/helpers';

export default function ProfileCard({ user }) {
  if (!user) return null;

  const initials = (user.fullname || user.username || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-sm">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{user.fullname}</h2>
            <p className="text-sm text-slate-500">@{user.username}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {user.role}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  user.isActive !== false
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {user.isActive !== false ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
        <div className="flex items-center gap-3 text-sm">
          <Mail className="h-4 w-4 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Email</p>
            <p className="truncate font-medium text-slate-700">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <AtSign className="h-4 w-4 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Username</p>
            <p className="truncate font-medium text-slate-700">{user.username}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
          <div className="min-w-0">
            <p className="text-xs text-slate-400">Member Since</p>
            <p className="font-medium text-slate-700">{formatDate(user.createdAt)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
