import { useRef } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';
import { formatFileSize } from '../../utils/helpers';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches backend multer limit)
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];

export default function FileUpload({
  file,
  onFileSelect,
  onClear,
  error,
  required = false,
  disabled = false,
  label = 'Note File',
  hint = 'PDF, DOC, DOCX, PPT, or PPTX (max 5 MB)',
}) {
  const inputRef = useRef(null);

  const validateAndSelect = (selectedFile) => {
    if (!selectedFile) return;

    const ext = `.${selectedFile.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      onFileSelect(null, 'Invalid file type. Only PDF, DOC, DOCX, PPT, and PPTX files are allowed.');
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      onFileSelect(null, 'File too large. Maximum allowed size is 5 MB.');
      return;
    }

    onFileSelect(selectedFile, '');
  };

  const handleInputChange = (e) => {
    const selected = e.target.files?.[0];
    validateAndSelect(selected);
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
      </label>

      {!file ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
            error
              ? 'border-rose-300 bg-rose-50/50 hover:border-rose-400'
              : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-indigo-50/30'
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <UploadCloud className="mb-2 h-8 w-8 text-indigo-500" />
          <span className="text-sm font-medium text-slate-800">
            Click to select a file
          </span>
          <span className="mt-1 text-xs text-slate-500">{hint}</span>
        </button>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {file.name}
              </p>
              <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={onClear}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-rose-600"
            aria-label="Remove selected file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf"
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}
    </div>
  );
}
