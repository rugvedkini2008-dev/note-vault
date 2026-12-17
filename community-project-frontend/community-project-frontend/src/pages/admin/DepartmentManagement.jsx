import { useCallback, useEffect, useState } from 'react';
import { Building2, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import DepartmentForm from '../../components/forms/DepartmentForm';
import { departmentService } from '../../services/departmentService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDepartments = useCallback(async (targetPage = page, targetSearch = search) => {
    setLoading(true);
    setError('');
    try {
      const res = await departmentService.getAllDepartments({
        page: targetPage,
        limit: 10,
        search: targetSearch || undefined,
      });
      setDepartments(res?.data?.departments || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch departments'));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDepartments(page, search);
    }, 250);
    return () => clearTimeout(timer);
  }, [page, search, fetchDepartments]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingItem) {
        await departmentService.updateDepartment(editingItem._id, payload);
        toast.success('Department updated successfully');
      } else {
        await departmentService.createDepartment(payload);
        toast.success('Department created successfully');
      }
      setFormModalOpen(false);
      setEditingItem(null);
      fetchDepartments(page, search);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save department'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await departmentService.getDepartmentById(id);
      setDetailItem(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load department details'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await departmentService.deleteDepartment(deleteTarget._id);
      toast.success('Department deleted successfully');
      setDeleteTarget(null);
      fetchDepartments(page, search);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete department'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'departmentCode',
      label: 'Code',
      render: (row) => (
        <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
          {row.departmentCode}
        </span>
      ),
    },
    {
      key: 'departmentName',
      label: 'Department Name',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.departmentName}</span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="line-clamp-1 max-w-xs text-slate-500">
          {row.description || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => handleViewDetails(row._id)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingItem(row);
              setFormModalOpen(true);
            }}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="Edit department"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Delete department"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Department Management">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Departments</h2>
            <p className="text-sm text-slate-500">
              Manage academic departments across the institution.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingItem(null);
              setFormModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Department
          </Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by department name or code..."
            className="w-full sm:max-w-sm"
          />
        </div>

        {error ? (
          <ErrorMessage
            message={error}
            onRetry={() => fetchDepartments(page, search)}
          />
        ) : null}

        <DataTable
          columns={columns}
          data={departments}
          loading={loading}
          emptyIcon={Building2}
          emptyTitle="No departments found"
          emptyDescription="Create your first department to organize semesters and subjects."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal
        open={formModalOpen}
        title={editingItem ? 'Edit Department' : 'Add Department'}
        onClose={() => {
          setFormModalOpen(false);
          setEditingItem(null);
        }}
      >
        <DepartmentForm
          key={editingItem?._id || 'new'}
          initialData={editingItem}
          onSubmit={handleSave}
          onCancel={() => {
            setFormModalOpen(false);
            setEditingItem(null);
          }}
          submitting={submitting}
        />
      </Modal>

      <Modal
        open={Boolean(detailItem)}
        title="Department Details"
        onClose={() => setDetailItem(null)}
      >
        {detailItem ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Code</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {detailItem.departmentCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Name</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {detailItem.departmentName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">
                Description
              </dt>
              <dd className="mt-0.5 text-slate-600">
                {detailItem.description || 'No description provided.'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Created</dt>
              <dd className="mt-0.5 text-slate-600">
                {formatDate(detailItem.createdAt)}
              </dd>
            </div>
          </dl>
        ) : null}
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Department?"
        message={`Are you sure you want to delete "${deleteTarget?.departmentName}"? This cannot be undone.`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
