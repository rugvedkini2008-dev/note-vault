import { ExternalLink, FileText, X } from 'lucide-react';

export default function PDFPreview({ open, title, fileUrl, fileType, onClose }) {
  if (!open) return null;

  const isPdf = String(fileType || '').toLowerCase() === 'pdf' || String(fileUrl || '').toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-5 w-5 shrink-0 text-indigo-600" />
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {title || 'Document Preview'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {fileUrl ? (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in new tab
              </a>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100">
          {!fileUrl ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">
              File URL is unavailable for preview.
            </div>
          ) : isPdf ? (
            <iframe
              src={fileUrl}
              title={title || 'PDF Preview'}
              className="h-full w-full border-0"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <FileText className="h-10 w-10 text-slate-400" />
              <p className="text-sm text-slate-600">
                Inline preview is only supported for PDF files.
              </p>
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <ExternalLink className="h-4 w-4" />
                Open File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
