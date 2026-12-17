import { useCallback, useEffect, useState } from 'react';
import { Eye, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import SemesterForm from '../../components/forms/SemesterForm';
import { semesterService } from '../../services/semesterService';
import { departmentService } from '../../services/departmentService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

export default function SemesterManagement() {
  const [semesters, setSemesters] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    departmentService
      .getAllDepartments({ limit: 100 })
      .then((res) => setDepartments(res?.data?.departments || []))
      .catch(() => {});
  }, []);

  const fetchSemesters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (departmentFilter && !search) {
        const res = await semesterService.getSemestersByDepartment(departmentFilter);
        setSemesters(res?.data?.semesters || []);
        setPagination(null);
      } else {
        const res = await semesterService.getAllSemesters({
          page,
          limit: 10,
          search: search || undefined,
          departmentId: departmentFilter || undefined,
        });
        setSemesters(res?.data?.semesters || []);
        setPagination(res?.data?.pagination || null);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch semesters'));
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSemesters();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchSemesters]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingItem) {
        await semesterService.updateSemester(editingItem._id, payload);
        toast.success('Semester updated successfully');
      } else {
        await semesterService.createSemester(payload);
        toast.success('Semester created successfully');
      }
      setFormModalOpen(false);
      setEditingItem(null);
      fetchSemesters();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save semester'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await semesterService.getSemesterById(id);
      setDetailItem(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load semester details'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await semesterService.deleteSemester(deleteTarget._id);
      toast.success('Semester deleted successfully');
      setDeleteTarget(null);
      fetchSemesters();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete semester'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'semesterNumber',
      label: 'Sem #',
      render: (row) => (
        <span className="rounded-md bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
          Sem {row.semesterNumber}
        </span>
      ),
    },
    {
      key: 'semesterName',
      label: 'Semester Name',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.semesterName}</span>
      ),
    },
    {
      key: 'departmentId',
      label: 'Department',
      render: (row) =>
        row.departmentId?.departmentName
          ? `${row.departmentId.departmentName} (${row.departmentId.departmentCode})`
          : '—',
    },
    {
      key: 'academicYear',
      label: 'Academic Year',
      render: (row) => row.academicYear || '—',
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
            title="Edit semester"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Delete semester"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Semester Management">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Semesters</h2>
            <p className="text-sm text-slate-500">
              Manage semesters and link them to departments.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingItem(null);
              setFormModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Semester
          </Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by semester name or year..."
            className="w-full sm:max-w-xs"
          />
          <FilterDropdown
            value={departmentFilter}
            onChange={(val) => {
              setDepartmentFilter(val);
              setPage(1);
            }}
            placeholder="All Departments"
            options={departments.map((d) => ({
              value: d._id,
              label: `${d.departmentName} (${d.departmentCode})`,
            }))}
            className="w-full sm:w-64"
          />
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchSemesters} /> : null}

        <DataTable
          columns={columns}
          data={semesters}
          loading={loading}
          emptyIcon={Layers}
          emptyTitle="No semesters found"
          emptyDescription="Add a semester under a department to start organizing subjects."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal
        open={formModalOpen}
        title={editingItem ? 'Edit Semester' : 'Add Semester'}
        onClose={() => {
          setFormModalOpen(false);
          setEditingItem(null);
        }}
      >
        <SemesterForm
          key={editingItem?._id || 'new'}
          initialData={editingItem}
          departments={departments}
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
        title="Semester Details"
        onClose={() => setDetailItem(null)}
      >
        {detailItem ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Semester</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {detailItem.semesterName} (Number {detailItem.semesterNumber})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Department</dt>
              <dd className="mt-0.5 text-slate-700">
                {detailItem.departmentId?.departmentName || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">
                Academic Year
              </dt>
              <dd className="mt-0.5 text-slate-700">
                {detailItem.academicYear || '—'}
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
        title="Delete Semester?"
        message={`Are you sure you want to delete "${deleteTarget?.semesterName}"?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
