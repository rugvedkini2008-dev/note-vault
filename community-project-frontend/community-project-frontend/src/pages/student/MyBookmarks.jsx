import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Download, ExternalLink, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import ErrorMessage from '../../components/common/ErrorMessage';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { bookmarkService } from '../../services/bookmarkService';
import { downloadService } from '../../services/downloadService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, saveBlobAsFile } from '../../utils/helpers';

export default function MyBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState('desc');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [downloadingId, setDownloadingId] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const fetchBookmarks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookmarkService.getMyBookmarks({
        page,
        limit: 10,
        order,
      });
      setBookmarks(res?.data?.bookmarks || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch bookmarks'));
    } finally {
      setLoading(false);
    }
  }, [page, order]);

  useEffect(() => {
    let active = true;
    bookmarkService
      .getMyBookmarks({ page, limit: 10, order })
      .then((res) => {
        if (!active) return;
        setBookmarks(res?.data?.bookmarks || []);
        setPagination(res?.data?.pagination || null);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to fetch bookmarks'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, order]);

  const filteredBookmarks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bookmarks;
    return bookmarks.filter((b) => {
      const note = b.noteId;
      return (
        note?.title?.toLowerCase().includes(q) ||
        note?.subjectId?.subjectName?.toLowerCase().includes(q) ||
        note?.categoryId?.categoryName?.toLowerCase().includes(q)
      );
    });
  }, [bookmarks, search]);

  const handleDownload = async (noteId) => {
    setDownloadingId(noteId);
    try {
      const res = await downloadService.downloadNote(noteId);
      const data = res?.data;
      if (!data?.downloadUrl) {
        toast.error('File URL is unavailable.');
        return;
      }
      const blob = await downloadService.fetchNoteFileBlob(noteId);
      saveBlobAsFile(blob, data.fileName);
      toast.success(`Downloading "${data.title}"`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download note'));
    } finally {
      setDownloadingId(null);
    }
  };

  const handleRemoveBookmark = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await bookmarkService.removeBookmark(removeTarget._id);
      toast.success('Bookmark removed');
      setRemoveTarget(null);
      fetchBookmarks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to remove bookmark'));
    } finally {
      setRemoving(false);
    }
  };

  const columns = [
    {
      key: 'note',
      label: 'Note Title',
      render: (row) =>
        row.noteId ? (
          <Link
            to={`/student/notes/${row.noteId._id}`}
            className="font-semibold text-slate-900 hover:text-indigo-600"
          >
            {row.noteId.title}
          </Link>
        ) : (
          <span className="text-slate-400">Deleted Note</span>
        ),
    },
    {
      key: 'subject',
      label: 'Subject',
      render: (row) => row.noteId?.subjectId?.subjectName || '—',
    },
    {
      key: 'semester',
      label: 'Semester',
      render: (row) => row.noteId?.semesterId?.semesterName || '—',
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => row.noteId?.categoryId?.categoryName || '—',
    },
    {
      key: 'downloads',
      label: 'Downloads',
      render: (row) => row.noteId?.downloadCount ?? 0,
    },
    {
      key: 'createdAt',
      label: 'Bookmarked On',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          {row.noteId?._id ? (
            <>
              <Link
                to={`/student/notes/${row.noteId._id}`}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                title="Open note details"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
              <button
                type="button"
                disabled={downloadingId === row.noteId._id}
                onClick={() => handleDownload(row.noteId._id)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 disabled:opacity-50"
                title="Download note"
              >
                <Download className="h-4 w-4" />
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setRemoveTarget(row)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Remove bookmark"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="My Bookmarks">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Saved Bookmarks
            </h2>
            <p className="text-sm text-slate-500">
              Quickly access notes you have saved for later study.
            </p>
          </div>
          <Link
            to="/student/notes"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Browse More Notes
          </Link>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Filter current page by title, subject, or category..."
            className="w-full sm:max-w-sm"
          />
          <select
            value={order}
            onChange={(e) => {
              setOrder(e.target.value);
              setPage(1);
            }}
            className="self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="desc">Newest Bookmarks</option>
            <option value="asc">Oldest Bookmarks</option>
          </select>
        </div>

        {error ? (
          <ErrorMessage message={error} onRetry={fetchBookmarks} />
        ) : null}

        <DataTable
          columns={columns}
          data={filteredBookmarks}
          loading={loading}
          emptyIcon={Bookmark}
          emptyTitle="No bookmarks yet"
          emptyDescription="Click the bookmark icon on any approved note to save it here."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <ConfirmationModal
        open={Boolean(removeTarget)}
        title="Remove Bookmark?"
        message={`Remove "${removeTarget?.noteId?.title || 'this note'}" from your bookmarks?`}
        confirmText="Remove"
        loading={removing}
        onConfirm={handleRemoveBookmark}
        onCancel={() => setRemoveTarget(null)}
      />
    </DashboardLayout>
  );
}
