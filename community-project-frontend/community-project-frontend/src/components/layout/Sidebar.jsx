import { NavLink } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  FileCheck2,
  FileText,
  FolderUp,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  Shield,
  Tag,
  UploadCloud,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function Sidebar({ isOpen, onClose, onRequestLogout }) {
  const { user, role } = useAuth();
  const isAdmin = role === 'admin';

  const navItems = isAdmin
    ? [
        {
          to: '/admin/dashboard',
          label: 'Admin Dashboard',
          icon: LayoutDashboard,
        },
        {
          to: '/admin/users',
          label: 'Users',
          icon: Users,
        },
        {
          to: '/admin/departments',
          label: 'Departments',
          icon: Building2,
        },
        {
          to: '/admin/semesters',
          label: 'Semesters',
          icon: Layers,
        },
        {
          to: '/admin/subjects',
          label: 'Subjects',
          icon: BookOpen,
        },
        {
          to: '/admin/categories',
          label: 'Categories',
          icon: Tag,
        },
        {
          to: '/admin/notes',
          label: 'Notes Management',
          icon: FileCheck2,
        },
        {
          to: '/admin/notifications',
          label: 'Notifications',
          icon: Bell,
        },
        {
          to: '/admin/profile',
          label: 'Admin Profile',
          icon: User,
        },
      ]
    : [
        {
          to: '/student/dashboard',
          label: 'Student Dashboard',
          icon: LayoutDashboard,
        },
        {
          to: '/student/notes',
          label: 'Browse Notes',
          icon: FileText,
        },
        {
          to: '/student/upload',
          label: 'Upload Notes',
          icon: UploadCloud,
        },
        {
          to: '/student/my-notes',
          label: 'My Uploaded Notes',
          icon: FolderUp,
        },
        {
          to: '/student/bookmarks',
          label: 'My Bookmarks',
          icon: Bookmark,
        },
        {
          to: '/student/downloads',
          label: 'Download History',
          icon: History,
        },
        {
          to: '/student/notifications',
          label: 'Notifications',
          icon: Bell,
        },
        {
          to: '/student/profile',
          label: 'My Profile',
          icon: User,
        },
      ];

  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                DBATU VAULT 
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                {isAdmin ? 'Admin Portal' : 'Student Portal'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Shield className="h-3.5 w-3.5 text-indigo-600" />
              Stage 3 Complete
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Full academic, notes, bookmarks, comments &amp; notifications active.
            </p>
          </div>
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              {(user?.fullname || user?.username || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {user?.fullname}
              </p>
              <p className="truncate text-[11px] capitalize text-slate-500">
                {user?.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRequestLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
