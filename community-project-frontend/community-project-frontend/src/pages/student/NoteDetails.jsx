import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  Eye,
  FileText,
  Layers,
  Tag,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Button from '../../components/common/Button';
import PDFPreview from '../../components/notes/PDFPreview';
import BookmarkButton from '../../components/notes/BookmarkButton';
import CommentSection from '../../components/notes/CommentSection';
import { noteService } from '../../services/noteService';
import { downloadService } from '../../services/downloadService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, formatFileSize, saveBlobAsFile } from '../../utils/helpers';

export default function NoteDetails() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [previewState, setPreviewState] = useState({
    open: false,
    fileUrl: '',
  });

  const fetchNote = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await noteService.getNoteById(id);
      setNote(res?.data || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load note details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    noteService
      .getNoteById(id)
      .then((res) => {
        if (!active) return;
        setNote(res?.data || null);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load note details'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleDownload = async () => {
    if (!note) return;
    setDownloading(true);
    try {
      const res = await downloadService.downloadNote(note._id);
      const data = res?.data;
      if (!data?.downloadUrl) {
        toast.error('File URL is unavailable for this note.');
        return;
      }
      const blob = await downloadService.fetchNoteFileBlob(note._id);
      saveBlobAsFile(blob, data.fileName);
      toast.success('Download started');
      fetchNote();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to download note'));
    } finally {
      setDownloading(false);
    }
  };

  const handlePreview = () => {
    if (!note) return;
    setPreviewState({
      open: true,
      fileUrl: downloadService.getInlinePreviewUrl(note._id),
    });
  };

  return (
    <DashboardLayout title="Note Details">
      <div className="space-y-5">
        <Link
          to="/student/notes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Notes
        </Link>

        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading note details..." />
          </div>
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchNote} />
        ) : note ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-600">
                    {note.fileType || 'FILE'} • {formatFileSize(note.fileSize)}
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  {note.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <BookmarkButton noteId={note._id} variant="button" />
                <Button variant="secondary" onClick={handlePreview}>
                  <Eye className="h-4 w-4" />
                  Preview
                </Button>
                <Button onClick={handleDownload} loading={downloading}>
                  <Download className="h-4 w-4" />
                  {downloading ? 'Preparing...' : 'Download Note'}
                </Button>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Description
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {note.description || 'No description provided for this note.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <p className="text-xs text-slate-400">Subject</p>
                    <p className="text-sm font-medium text-slate-900">
                      {note.subjectId?.subjectName || '—'}
                      {note.subjectId?.subjectCode
                        ? ` (${note.subjectId.subjectCode})`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Layers className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <p className="text-xs text-slate-400">Semester</p>
                    <p className="text-sm font-medium text-slate-900">
                      {note.semesterId?.semesterName || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Tag className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <p className="text-xs text-slate-400">Category</p>
                    <p className="text-sm font-medium text-slate-900">
                      {note.categoryId?.categoryName || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <p className="text-xs text-slate-400">Uploaded By</p>
                    <p className="text-sm font-medium text-slate-900">
                      {note.uploadedBy?.fullname || note.uploadedBy?.username || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <p className="text-xs text-slate-400">Upload Date</p>
                    <p className="text-sm font-medium text-slate-900">
                      {formatDate(note.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <p className="text-xs text-slate-400">Downloads</p>
                    <p className="text-sm font-medium text-slate-900">
                      {note.downloadCount ?? 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {note ? <CommentSection noteId={note._id} /> : null}
      </div>

      <PDFPreview
        open={previewState.open}
        title={note?.title}
        fileUrl={previewState.fileUrl}
        fileType={note?.fileType}
        onClose={() => setPreviewState({ open: false, fileUrl: '' })}
      />
    </DashboardLayout>
  );
}
