import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  Download,
  FileText,
  Layers,
  Tag,
  User,
} from 'lucide-react';
import { formatDate, formatFileSize } from '../../utils/helpers';
import BookmarkButton from './BookmarkButton';

export default function NoteCard({ note, onDownload, downloading = false }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-600">
              {note.fileType || 'PDF'} • {formatFileSize(note.fileSize)}
            </span>
            <BookmarkButton noteId={note._id} variant="icon" />
          </div>
        </div>

        <Link
          to={`/student/notes/${note._id}`}
          className="mt-3 block text-base font-semibold text-slate-900 transition hover:text-indigo-600"
        >
          {note.title}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {note.description || 'No description provided.'}
        </p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {note.subjectId?.subjectName || 'General Subject'}
              {note.subjectId?.subjectCode ? ` (${note.subjectId.subjectCode})` : ''}
            </span>
          </div>
          {note.semesterId ? (
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{note.semesterId.semesterName}</span>
            </div>
          ) : null}
          {note.categoryId ? (
            <div className="flex items-center gap-2">
              <Tag className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{note.categoryId.categoryName}</span>
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {note.uploadedBy?.fullname || note.uploadedBy?.username || 'Unknown'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(note.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Download className="h-3.5 w-3.5" />
            {note.downloadCount ?? 0}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/student/notes/${note._id}`}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Details
          </Link>
          {onDownload ? (
            <button
              type="button"
              disabled={downloading}
              onClick={() => onDownload(note._id)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? '...' : 'Download'}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
