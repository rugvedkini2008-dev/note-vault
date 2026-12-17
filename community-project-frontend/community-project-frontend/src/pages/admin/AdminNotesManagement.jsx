import { useCallback, useEffect, useState } from 'react';
import { Eye, FileText, History, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import Pagination from '../../components/common/Pagination';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import NoteUploadForm from '../../components/forms/NoteUploadForm';
import PDFPreview from '../../components/notes/PDFPreview';
import { noteService } from '../../services/noteService';
import { semesterService } from '../../services/semesterService';
import { subjectService } from '../../services/subjectService';
import { categoryService } from '../../services/categoryService';
import { downloadService } from '../../services/downloadService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, formatFileSize } from '../../utils/helpers';

export default function AdminNotesManagement() {
  const [notes, setNotes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailNote, setDetailNote] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [previewState, setPreviewState] = useState({
    open: false,
    title: '',
    fileUrl: '',
    fileType: '',
  });

  const [historyModal, setHistoryModal] = useState({
    open: false,
    noteTitle: '',
    downloads: [],
    loading: false,
  });

  useEffect(() => {
    Promise.allSettled([
      semesterService.getAllSemesters({ limit: 100 }),
      subjectService.getAllSubjects({ limit: 100 }),
      categoryService.getAllCategories({ limit: 100 }),
    ]).then(([sem, sub, cat]) => {
      if (sem.status === 'fulfilled') setSemesters(sem.value?.data?.semesters || []);
      if (sub.status === 'fulfilled') setSubjects(sub.value?.data?.subjects || []);
      if (cat.status === 'fulfilled') setCategories(cat.value?.data?.categories || []);
    });
  }, []);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await noteService.getAllNotes({
        page,
        limit: 10,
        search: search || undefined,
        subjectId: subjectFilter || undefined,
        semesterId: semesterFilter || undefined,
        categoryId: categoryFilter || undefined,
        sort: 'newest',
      });
      setNotes(res?.data?.notes || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch notes'));
    } finally {
      setLoading(false);
    }
  }, [page, search, subjectFilter, semesterFilter, categoryFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const handleViewDetails = async (id) => {
    try {
      const res = await noteService.getNoteById(id);
      setDetailNote(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load note details'));
    }
  };

  const handlePreview = (note) => {
    setPreviewState({
      open: true,
      title: note.title,
      fileUrl: downloadService.getInlinePreviewUrl(note._id),
      fileType: note.fileType,
    });
  };

  const handleEditSave = async (formData) => {
    if (!editingNote) return;
    setSavingEdit(true);
    try {
      await noteService.updateNote(editingNote._id, formData);
      toast.success('Note updated successfully');
      setEditingNote(null);
      fetchNotes();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update note'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await noteService.deleteNote(deleteTarget._id);
      toast.success('Note deleted successfully');
      setDeleteTarget(null);
      fetchNotes();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete note'));
    } finally {
      setDeleting(false);
    }
  };

  const handleViewHistory = async (note) => {
    setHistoryModal({
      open: true,
      noteTitle: note.title,
      downloads: [],
      loading: true,
    });
    try {
      const res = await downloadService.getNoteDownloadHistory(note._id, {
        limit: 20,
      });
      setHistoryModal((prev) => ({
        ...prev,
        downloads: res?.data?.downloads || [],
        loading: false,
      }));
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load download history'));
      setHistoryModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Note',
      render: (row) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">
            {row.subjectId?.subjectName || '—'} • {row.fileType?.toUpperCase() || 'FILE'} (
            {formatFileSize(row.fileSize)})
          </p>
        </div>
      ),
    },
    {
      key: 'uploadedBy',
      label: 'Uploaded By',
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-slate-800">
            {row.uploadedBy?.fullname || '—'}
          </p>
          <p className="text-xs text-slate-500">@{row.uploadedBy?.username || '—'}</p>
        </div>
      ),
    },
    {
      key: 'downloadCount',
      label: 'Downloads',
      render: (row) => row.downloadCount ?? 0,
    },
    {
      key: 'createdAt',
      label: 'Uploaded',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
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
            onClick={() => handlePreview(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="Preview PDF"
          >
            <FileText className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleViewHistory(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="Download history"
          >
            <History className="h-4 w-4" />
          </button>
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
    <DashboardLayout title="Notes Management">
      <div className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Notes Management
          </h2>
          <p className="text-sm text-slate-500">
            View, preview, edit, or remove uploaded study notes across the platform.
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search notes..."
          />
          <FilterDropdown
            value={subjectFilter}
            onChange={(val) => {
              setSubjectFilter(val);
              setPage(1);
            }}
            placeholder="All Subjects"
            options={subjects.map((s) => ({
              value: s._id,
              label: `${s.subjectName} (${s.subjectCode})`,
            }))}
          />
          <FilterDropdown
            value={semesterFilter}
            onChange={(val) => {
              setSemesterFilter(val);
              setPage(1);
            }}
            placeholder="All Semesters"
            options={semesters.map((s) => ({
              value: s._id,
              label: `${s.semesterName} (Sem ${s.semesterNumber})`,
            }))}
          />
          <FilterDropdown
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
            placeholder="All Categories"
            options={categories.map((c) => ({
              value: c._id,
              label: c.categoryName,
            }))}
          />
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchNotes} /> : null}

        <DataTable
          columns={columns}
          data={notes}
          loading={loading}
          emptyIcon={FileText}
          emptyTitle="No notes match your filters"
          emptyDescription="Try clearing search or filter criteria."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Note Details Modal */}
      <Modal
        open={Boolean(detailNote)}
        title="Note Details"
        onClose={() => setDetailNote(null)}
      >
        {detailNote ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Title</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {detailNote.title}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Description</dt>
              <dd className="mt-0.5 text-slate-600">
                {detailNote.description || 'No description provided.'}
              </dd>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs font-medium text-slate-400 uppercase">Subject</dt>
                <dd className="mt-0.5 text-slate-800">
                  {detailNote.subjectId?.subjectName || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400 uppercase">Category</dt>
                <dd className="mt-0.5 text-slate-800">
                  {detailNote.categoryId?.categoryName || '—'}
                </dd>
              </div>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Uploaded By</dt>
              <dd className="mt-0.5 text-slate-800">
                {detailNote.uploadedBy?.fullname} (@{detailNote.uploadedBy?.username})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">File</dt>
              <dd className="mt-0.5 text-slate-600">
                {detailNote.fileName} ({formatFileSize(detailNote.fileSize)})
              </dd>
            </div>
          </dl>
        ) : null}
      </Modal>

      {/* Edit Note Modal */}
      <Modal
        open={Boolean(editingNote)}
        title="Edit Note"
        maxWidth="max-w-2xl"
        onClose={() => setEditingNote(null)}
      >
        {editingNote ? (
          <NoteUploadForm
            key={editingNote._id}
            initialData={editingNote}
            onSubmit={handleEditSave}
            onCancel={() => setEditingNote(null)}
            submitting={savingEdit}
          />
        ) : null}
      </Modal>

      {/* Download History Modal */}
      <Modal
        open={historyModal.open}
        title={`Download History — ${historyModal.noteTitle}`}
        maxWidth="max-w-xl"
        onClose={() =>
          setHistoryModal({ open: false, noteTitle: '', downloads: [], loading: false })
        }
      >
        {historyModal.loading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading download history...
          </p>
        ) : historyModal.downloads.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No downloads recorded for this note yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {historyModal.downloads.map((d) => (
              <li key={d._id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-slate-900">
                    {d.userId?.fullname || 'Unknown User'}
                  </p>
                  <p className="text-xs text-slate-500">
                    @{d.userId?.username} • {d.userId?.email}
                  </p>
                </div>
                <span className="text-xs text-slate-500">
                  {formatDate(d.downloadedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Note?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <PDFPreview
        open={previewState.open}
        title={previewState.title}
        fileUrl={previewState.fileUrl}
        fileType={previewState.fileType}
        onClose={() =>
          setPreviewState({ open: false, title: '', fileUrl: '', fileType: '' })
        }
      />
    </DashboardLayout>
  );
}
