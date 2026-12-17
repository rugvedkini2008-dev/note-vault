import { useCallback, useEffect, useState } from 'react';
import { Eye, ShieldCheck, Trash2, UserCheck, UserX, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import Pagination from '../../components/common/Pagination';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/userService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

export default function UserManagement() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailUser, setDetailUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await userService.getAllUsers({
        page,
        limit: 10,
        search: search || undefined,
        role: roleFilter || undefined,
        isActive: statusFilter || undefined,
      });
      setUsers(res?.data?.users || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch users'));
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleViewUser = async (id) => {
    try {
      const res = await userService.getUserById(id);
      setDetailUser(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load user details'));
    }
  };

  const handleToggleStatus = async (targetUser) => {
    setActing(true);
    try {
      const nextActive = targetUser.isActive === false;
      await userService.updateUserStatus(targetUser._id, nextActive);
      toast.success(
        `User ${nextActive ? 'activated' : 'deactivated'} successfully`
      );
      fetchUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update user status'));
    } finally {
      setActing(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActing(true);
    try {
      await userService.deleteUser(deleteTarget._id);
      toast.success('User deleted successfully');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete user'));
    } finally {
      setActing(false);
    }
  };

  const columns = [
    {
      key: 'fullname',
      label: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.fullname}</p>
          <p className="text-xs text-slate-500">
            @{row.username} • {row.email}
          </p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
          <ShieldCheck className="h-3 w-3" />
          {row.role}
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
            row.isActive !== false
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {row.isActive !== false ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => {
        const isSelf = String(row._id) === String(currentUser?._id);
        const isActive = row.isActive !== false;
        return (
          <div className="inline-flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => handleViewUser(row._id)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
              title="View user"
            >
              <Eye className="h-4 w-4" />
            </button>
            {!isSelf ? (
              <>
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => handleToggleStatus(row)}
                  className={`rounded-lg p-1.5 ${
                    isActive
                      ? 'text-amber-600 hover:bg-amber-50'
                      : 'text-emerald-600 hover:bg-emerald-50'
                  }`}
                  title={isActive ? 'Deactivate user' : 'Activate user'}
                >
                  {isActive ? (
                    <UserX className="h-4 w-4" />
                  ) : (
                    <UserCheck className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={acting}
                  onClick={() => setDeleteTarget(row)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete user"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <DashboardLayout title="User Management">
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Users</h2>
          <p className="text-sm text-slate-500">
            View accounts, manage active status, and moderate platform users.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by name, username, or email..."
          />
          <FilterDropdown
            value={roleFilter}
            onChange={(val) => {
              setRoleFilter(val);
              setPage(1);
            }}
            placeholder="All Roles"
            options={[
              { value: 'student', label: 'Student' },
              { value: 'faculty', label: 'Faculty' },
              { value: 'admin', label: 'Admin' },
              { value: 'reporter', label: 'Reporter' },
            ]}
          />
          <FilterDropdown
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            placeholder="All Statuses"
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ]}
          />
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchUsers} /> : null}

        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          emptyIcon={Users}
          emptyTitle="No users found"
          emptyDescription="Try adjusting your search or role filters."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal
        open={Boolean(detailUser)}
        title="User Details"
        onClose={() => setDetailUser(null)}
      >
        {detailUser ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Full Name</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {detailUser.fullname}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Username</dt>
              <dd className="mt-0.5 text-slate-700">@{detailUser.username}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Email</dt>
              <dd className="mt-0.5 text-slate-700">{detailUser.email}</dd>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs font-medium text-slate-400 uppercase">Role</dt>
                <dd className="mt-0.5 capitalize text-slate-700">{detailUser.role}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400 uppercase">Status</dt>
                <dd className="mt-0.5 text-slate-700">
                  {detailUser.isActive !== false ? 'Active' : 'Inactive'}
                </dd>
              </div>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Joined</dt>
              <dd className="mt-0.5 text-slate-600">{formatDate(detailUser.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete User?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.fullname}" (@${deleteTarget?.username})?`}
        confirmText="Delete"
        loading={acting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
