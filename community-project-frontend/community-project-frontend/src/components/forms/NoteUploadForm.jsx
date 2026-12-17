import { useState } from 'react';
import FormInput from './FormInput';
import FileUpload from './FileUpload';
import Button from '../common/Button';
import {
  CATEGORY_NAMES,
  DEPARTMENT_OPTIONS,
  SEMESTER_OPTIONS,
  SUBJECT_OPTIONS,
} from '../../utils/academicEnums';

export default function NoteUploadForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  uploadProgress = 0,
}) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    department:
      initialData?.subjectId?.departmentId?.departmentName ||
      initialData?.department ||
      '',
    semester:
      initialData?.semesterId?.semesterName || initialData?.semester || '',
    subject:
      initialData?.subjectId?.subjectName || initialData?.subject || '',
    category:
      initialData?.categoryId?.categoryName || initialData?.category || '',
  });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileSelect = (selectedFile, fileError) => {
    setFile(selectedFile);
    setErrors((prev) => ({ ...prev, file: fileError || '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Note title is required';
    if (!form.subject) next.subject = 'Subject is required';
    if (!initialData && !file) next.file = 'Please select a note file to upload';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('description', form.description.trim());
    formData.append('subject', form.subject);
    if (form.department) formData.append('department', form.department);
    if (form.semester) formData.append('semester', form.semester);
    if (form.category) formData.append('category', form.category);
    if (file) formData.append('file', file);

    const resetForm = () => {
      setForm({
        title: '',
        description: '',
        department: '',
        semester: '',
        subject: '',
        category: '',
      });
      setFile(null);
      setErrors({});
    };

    await onSubmit(formData, resetForm);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <FormInput
        id="note-title"
        name="title"
        label="Note Title"
        value={form.title}
        onChange={handleChange}
        placeholder="e.g. Unit 3 — Binary Search Trees"
        error={errors.title}
        disabled={submitting}
        required
      />

      <div className="space-y-1.5">
        <label
          htmlFor="note-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="note-description"
          name="description"
          rows={3}
          maxLength={1000}
          value={form.description}
          onChange={handleChange}
          disabled={submitting}
          placeholder="Brief summary of topics covered in these notes..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="note-department"
            className="block text-sm font-medium text-slate-700"
          >
            Department
          </label>
          <select
            id="note-department"
            name="department"
            value={form.department}
            onChange={handleChange}
            disabled={submitting}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            <option value="">Select department (optional)</option>
            {DEPARTMENT_OPTIONS.map((dept) => (
              <option key={dept.code} value={dept.name}>
                {dept.name} ({dept.code})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="note-semester"
            className="block text-sm font-medium text-slate-700"
          >
            Semester
          </label>
          <select
            id="note-semester"
            name="semester"
            value={form.semester}
            onChange={handleChange}
            disabled={submitting}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            <option value="">Select semester (optional)</option>
            {SEMESTER_OPTIONS.map((sem) => (
              <option key={sem.number} value={sem.name}>
                {sem.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="note-subject"
            className="block text-sm font-medium text-slate-700"
          >
            Subject<span className="ml-0.5 text-rose-500">*</span>
          </label>
          <select
            id="note-subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            disabled={submitting}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-100 ${
              errors.subject
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          >
            <option value="">Select subject</option>
            {SUBJECT_OPTIONS.map((sub) => (
              <option key={sub.code} value={sub.name}>
                {sub.name} ({sub.code})
              </option>
            ))}
          </select>
          {errors.subject ? (
            <p className="text-xs font-medium text-rose-600">{errors.subject}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="note-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <select
            id="note-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            disabled={submitting}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
          >
            <option value="">Select category (optional)</option>
            {CATEGORY_NAMES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <FileUpload
        file={file}
        onFileSelect={handleFileSelect}
        onClear={() => setFile(null)}
        error={errors.file}
        required={!initialData}
        disabled={submitting}
        label={
          initialData
            ? 'Replace Note File (Optional)'
            : 'Note File (PDF / Docs / Slides)'
        }
      />

      {submitting && uploadProgress > 0 ? (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-slate-600">
            <span>Uploading to cloud storage...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      ) : null}

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={submitting}>
          {submitting
            ? 'Uploading...'
            : initialData
            ? 'Save Changes'
            : 'Upload Note'}
        </Button>
      </div>
    </form>
  );
}
