import { useCallback, useEffect, useState } from 'react';
import { Download, History } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import ErrorMessage from '../../components/common/ErrorMessage';
import { downloadService } from '../../services/downloadService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, formatFileSize, saveBlobAsFile } from '../../utils/helpers';

export default function DownloadHistory() {
  const [downloads, setDownloads] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchDownloads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await downloadService.getMyDownloads({
        page,
        limit: 10,
        order,
      });
      setDownloads(res?.data?.downloads || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch download history'));
    } finally {
      setLoading(false);
    }
  }, [page, order]);

  useEffect(() => {
    let active = true;
    downloadService
      .getMyDownloads({ page, limit: 10, order })
      .then((res) => {
        if (!active) return;
        setDownloads(res?.data?.downloads || []);
        setPagination(res?.data?.pagination || null);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to fetch download history'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, order]);

  const handleRedownload = async (note) => {
    if (!note?._id) return;
    setDownloadingId(note._id);
    try {
      const res = await downloadService.downloadNote(note._id);
      const data = res?.data;
      if (!data?.downloadUrl) {
        toast.error('File URL is unavailable.');
        return;
      }
      const blob = await downloadService.fetchNoteFileBlob(note._id);
      saveBlobAsFile(blob, data.fileName);
      toast.success(`Downloading "${data.title}"`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download note'));
    } finally {
      setDownloadingId(null);
    }
  };

  const columns = [
    {
      key: 'note',
      label: 'Note',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">
            {row.noteId?.title || 'Deleted Note'}
          </p>
          <p className="text-xs text-slate-500">
            {row.noteId?.fileName || '—'}{' '}
            {row.noteId?.fileSize ? `(${formatFileSize(row.noteId.fileSize)})` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'subject',
      label: 'Subject',
      render: (row) => row.noteId?.subjectId?.subjectName || '—',
    },
    {
      key: 'category',
      label: 'Category',
      render: (row) => row.noteId?.categoryId?.categoryName || '—',
    },
    {
      key: 'downloadedAt',
      label: 'Downloaded On',
      render: (row) => formatDate(row.downloadedAt),
    },
    {
      key: 'actions',
      label: 'Action',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) =>
        row.noteId?._id ? (
          <button
            type="button"
            disabled={downloadingId === row.noteId._id}
            onClick={() => handleRedownload(row.noteId)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            {downloadingId === row.noteId._id ? '...' : 'Download Again'}
          </button>
        ) : (
          <span className="text-xs text-slate-400">Unavailable</span>
        ),
    },
  ];

  return (
    <DashboardLayout title="Download History">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              My Download History
            </h2>
            <p className="text-sm text-slate-500">
              View all study notes you have downloaded.
            </p>
          </div>
          <select
            value={order}
            onChange={(e) => {
              setOrder(e.target.value);
              setPage(1);
            }}
            className="self-start rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>

        {error ? <ErrorMessage message={error} onRetry={fetchDownloads} /> : null}

        <DataTable
          columns={columns}
          data={downloads}
          loading={loading}
          emptyIcon={History}
          emptyTitle="No downloads yet"
          emptyDescription="Notes you download from the library will appear here."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </DashboardLayout>
  );
}
