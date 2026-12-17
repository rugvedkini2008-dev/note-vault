import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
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
import SubjectForm from '../../components/forms/SubjectForm';
import { subjectService } from '../../services/subjectService';
import { departmentService } from '../../services/departmentService';
import { semesterService } from '../../services/semesterService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

export default function SubjectManagement() {
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      departmentService.getAllDepartments({ limit: 100 }),
      semesterService.getAllSemesters({ limit: 100 }),
    ]).then(([deptRes, semRes]) => {
      if (deptRes.status === 'fulfilled') {
        setDepartments(deptRes.value?.data?.departments || []);
      }
      if (semRes.status === 'fulfilled') {
        setSemesters(semRes.value?.data?.semesters || []);
      }
    });
  }, []);

  const visibleSemesters = useMemo(() => {
    if (!departmentFilter) return semesters;
    return semesters.filter((s) => {
      const deptId = s.departmentId?._id || s.departmentId;
      return String(deptId) === String(departmentFilter);
    });
  }, [semesters, departmentFilter]);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        search: search || undefined,
      };
      let res;
      if (semesterFilter && !departmentFilter) {
        res = await subjectService.getSubjectsBySemester(semesterFilter, params);
      } else if (departmentFilter) {
        res = await subjectService.getSubjectsByDepartment(departmentFilter, {
          ...params,
          semesterId: semesterFilter || undefined,
        });
      } else {
        res = await subjectService.getAllSubjects(params);
      }
      setSubjects(res?.data?.subjects || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch subjects'));
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentFilter, semesterFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubjects();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchSubjects]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingItem) {
        await subjectService.updateSubject(editingItem._id, payload);
        toast.success('Subject updated successfully');
      } else {
        await subjectService.createSubject(payload);
        toast.success('Subject created successfully');
      }
      setFormModalOpen(false);
      setEditingItem(null);
      fetchSubjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save subject'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await subjectService.getSubjectById(id);
      setDetailItem(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load subject details'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subjectService.deleteSubject(deleteTarget._id);
      toast.success('Subject deleted successfully');
      setDeleteTarget(null);
      fetchSubjects();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete subject'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'subjectCode',
      label: 'Code',
      render: (row) => (
        <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          {row.subjectCode}
        </span>
      ),
    },
    {
      key: 'subjectName',
      label: 'Subject Name',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.subjectName}</span>
      ),
    },
    {
      key: 'departmentId',
      label: 'Department',
      render: (row) => row.departmentId?.departmentCode || row.departmentId?.departmentName || '—',
    },
    {
      key: 'semesterId',
      label: 'Semester',
      render: (row) => row.semesterId?.semesterName || '—',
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
            title="Edit subject"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Delete subject"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Subject Management">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Subjects</h2>
            <p className="text-sm text-slate-500">
              Manage subjects across departments and semesters.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingItem(null);
              setFormModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by subject name or code..."
          />
          <FilterDropdown
            value={departmentFilter}
            onChange={(val) => {
              setDepartmentFilter(val);
              setSemesterFilter('');
              setPage(1);
            }}
            placeholder="All Departments"
            options={departments.map((d) => ({
              value: d._id,
              label: `${d.departmentName} (${d.departmentCode})`,
            }))}
          />
          <FilterDropdown
            value={semesterFilter}
            onChange={(val) => {
              setSemesterFilter(val);
              setPage(1);
            }}
            placeholder="All Semesters"
            options={visibleSemesters.map((s) => ({
              value: s._id,
              label: `${s.semesterName} (Sem ${s.semesterNumber})`,
            }))}
          />
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchSubjects} /> : null}

        <DataTable
          columns={columns}
          data={subjects}
          loading={loading}
          emptyIcon={BookOpen}
          emptyTitle="No subjects found"
          emptyDescription="Create subjects under a department and semester to enable note uploads."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal
        open={formModalOpen}
        title={editingItem ? 'Edit Subject' : 'Add Subject'}
        onClose={() => {
          setFormModalOpen(false);
          setEditingItem(null);
        }}
      >
        <SubjectForm
          key={editingItem?._id || 'new'}
          initialData={editingItem}
          departments={departments}
          semesters={semesters}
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
        title="Subject Details"
        onClose={() => setDetailItem(null)}
      >
        {detailItem ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Code</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {detailItem.subjectCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Name</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {detailItem.subjectName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Department</dt>
              <dd className="mt-0.5 text-slate-700">
                {detailItem.departmentId?.departmentName || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Semester</dt>
              <dd className="mt-0.5 text-slate-700">
                {detailItem.semesterId?.semesterName || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Description</dt>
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
        title="Delete Subject?"
        message={`Are you sure you want to delete "${deleteTarget?.subjectName}"?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
