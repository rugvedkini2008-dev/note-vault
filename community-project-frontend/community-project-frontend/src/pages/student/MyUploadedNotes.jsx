import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import NoteUploadForm from '../../components/forms/NoteUploadForm';
import PDFPreview from '../../components/notes/PDFPreview';
import { noteService } from '../../services/noteService';
import { departmentService } from '../../services/departmentService';
import { semesterService } from '../../services/semesterService';
import { subjectService } from '../../services/subjectService';
import { categoryService } from '../../services/categoryService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, formatFileSize } from '../../utils/helpers';

export default function MyUploadedNotes() {
  const [notes, setNotes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);

  const [editingNote, setEditingNote] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewNote, setPreviewNote] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      departmentService.getAllDepartments({ limit: 100 }),
      semesterService.getAllSemesters({ limit: 100 }),
      subjectService.getAllSubjects({ limit: 100 }),
      categoryService.getAllCategories({ limit: 100 }),
    ]).then(([d, sem, sub, cat]) => {
      if (d.status === 'fulfilled') setDepartments(d.value?.data?.departments || []);
      if (sem.status === 'fulfilled') setSemesters(sem.value?.data?.semesters || []);
      if (sub.status === 'fulfilled') setSubjects(sub.value?.data?.subjects || []);
      if (cat.status === 'fulfilled') setCategories(cat.value?.data?.categories || []);
    });
  }, []);

  const fetchMyNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await noteService.getMyUploadedNotes({
        page,
        limit: 10,
      });
      setNotes(res?.data?.notes || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch your uploaded notes'));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    let active = true;
    noteService
      .getMyUploadedNotes({
        page,
        limit: 10,
      })
      .then((res) => {
        if (!active) return;
        setNotes(res?.data?.notes || []);
        setPagination(res?.data?.pagination || null);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to fetch your uploaded notes'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  const handleEditSave = async (formData) => {
    if (!editingNote) return;
    setSaving(true);
    try {
      await noteService.updateNote(editingNote._id, formData);
      toast.success('Note updated successfully');
      setEditingNote(null);
      fetchMyNotes();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update note'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await noteService.deleteNote(deleteTarget._id);
      toast.success('Note deleted successfully');
      setDeleteTarget(null);
      fetchMyNotes();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete note'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Note Title',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">
            {row.fileName} ({formatFileSize(row.fileSize)})
          </p>
        </div>
      ),
    },
    {
      key: 'subjectId',
      label: 'Subject',
      render: (row) => row.subjectId?.subjectName || '—',
    },
    {
      key: 'createdAt',
      label: 'Upload Date',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'downloadCount',
      label: 'Downloads',
      render: (row) => row.downloadCount ?? 0,
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {row.fileUrl ? (
            <button
              type="button"
              onClick={() => setPreviewNote(row)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
              title="Preview file"
            >
              <Eye className="h-4 w-4" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setEditingNote(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="Edit note"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Delete note"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="My Uploaded Notes">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              My Uploaded Notes
            </h2>
            <p className="text-sm text-slate-500">
              View and manage notes you have uploaded.
            </p>
          </div>
          <Link
            to="/student/upload"
            className="inline-flex items-center gap-2 self-start rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Upload New Note
          </Link>
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchMyNotes} /> : null}

        <DataTable
          columns={columns}
          data={notes}
          loading={loading}
          emptyIcon={FileText}
          emptyTitle="No uploaded notes yet"
          emptyDescription="Upload your first study note to share it with your peers."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal
        open={Boolean(editingNote)}
        title="Edit Uploaded Note"
        maxWidth="max-w-2xl"
        onClose={() => setEditingNote(null)}
      >
        {editingNote ? (
          <NoteUploadForm
            key={editingNote._id}
            initialData={editingNote}
            departments={departments}
            semesters={semesters}
            subjects={subjects}
            categories={categories}
            onSubmit={handleEditSave}
            onCancel={() => setEditingNote(null)}
            submitting={saving}
          />
        ) : null}
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Uploaded Note?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <PDFPreview
        open={Boolean(previewNote)}
        title={previewNote?.title}
        fileUrl={previewNote?.fileUrl}
        fileType={previewNote?.fileType}
        onClose={() => setPreviewNote(null)}
      />
    </DashboardLayout>
  );
}
