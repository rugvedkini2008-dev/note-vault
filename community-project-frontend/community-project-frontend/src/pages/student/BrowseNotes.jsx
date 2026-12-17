import { useCallback, useEffect, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/common/SearchBar';
import FilterDropdown from '../../components/common/FilterDropdown';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import NoteCard from '../../components/notes/NoteCard';
import { noteService } from '../../services/noteService';
import { subjectService } from '../../services/subjectService';
import { semesterService } from '../../services/semesterService';
import { categoryService } from '../../services/categoryService';
import { downloadService } from '../../services/downloadService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { saveBlobAsFile } from '../../utils/helpers';

export default function BrowseNotes() {
  const [notes, setNotes] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('newest');

  const [subjects, setSubjects] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      subjectService.getAllSubjects({ limit: 100 }),
      semesterService.getAllSemesters({ limit: 100 }),
      categoryService.getAllCategories({ limit: 100 }),
    ]).then(([subRes, semRes, catRes]) => {
      if (subRes.status === 'fulfilled') setSubjects(subRes.value?.data?.subjects || []);
      if (semRes.status === 'fulfilled') setSemesters(semRes.value?.data?.semesters || []);
      if (catRes.status === 'fulfilled') setCategories(catRes.value?.data?.categories || []);
    });
  }, []);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await noteService.getAllNotes({
        page,
        limit: 9,
        search: search || undefined,
        subjectId: subjectId || undefined,
        semesterId: semesterId || undefined,
        categoryId: categoryId || undefined,
        sort,
      });
      setNotes(res?.data?.notes || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load notes'));
    } finally {
      setLoading(false);
    }
  }, [page, search, subjectId, semesterId, categoryId, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const handleDownload = async (noteId) => {
    setDownloadingId(noteId);
    try {
      const res = await downloadService.downloadNote(noteId);
      const data = res?.data;
      if (!data?.downloadUrl) {
        toast.error('File URL is unavailable for this note.');
        return;
      }
      const blob = await downloadService.fetchNoteFileBlob(noteId);
      saveBlobAsFile(blob, data.fileName);
      toast.success(`Downloading "${data.title}"`);
      fetchNotes();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download note'));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardLayout title="Browse Notes">
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Approved Study Notes
          </h2>
          <p className="text-sm text-slate-500">
            Search, filter, and download verified notes across subjects and semesters.
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search notes..."
            className="lg:col-span-2"
          />
          <FilterDropdown
            value={subjectId}
            onChange={(val) => {
              setSubjectId(val);
              setPage(1);
            }}
            placeholder="All Subjects"
            options={subjects.map((s) => ({
              value: s._id,
              label: `${s.subjectName} (${s.subjectCode})`,
            }))}
          />
          <FilterDropdown
            value={semesterId}
            onChange={(val) => {
              setSemesterId(val);
              setPage(1);
            }}
            placeholder="All Semesters"
            options={semesters.map((s) => ({
              value: s._id,
              label: `${s.semesterName} (Sem ${s.semesterNumber})`,
            }))}
          />
          <div className="grid grid-cols-2 gap-2">
            <FilterDropdown
              value={categoryId}
              onChange={(val) => {
                setCategoryId(val);
                setPage(1);
              }}
              placeholder="Category"
              options={categories.map((c) => ({
                value: c._id,
                label: c.categoryName,
              }))}
            />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              aria-label="Sort notes"
            >
              <option value="newest">Recent</option>
              <option value="popular">Popular</option>
            </select>
          </div>
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchNotes} /> : null}

        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading notes..." />
          </div>
        ) : notes.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No notes found"
            description="Try adjusting your search or filter criteria."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onDownload={handleDownload}
                downloading={downloadingId === note._id}
              />
            ))}
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </DashboardLayout>
  );
}
