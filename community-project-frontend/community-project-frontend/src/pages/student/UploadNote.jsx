import { useEffect, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import NoteUploadForm from '../../components/forms/NoteUploadForm';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { departmentService } from '../../services/departmentService';
import { semesterService } from '../../services/semesterService';
import { subjectService } from '../../services/subjectService';
import { categoryService } from '../../services/categoryService';
import { noteService } from '../../services/noteService';
import { getApiErrorMessage } from '../../utils/errorHandler';

export default function UploadNote() {
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [metaError, setMetaError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    Promise.allSettled([
      departmentService.getAllDepartments({ limit: 100 }),
      semesterService.getAllSemesters({ limit: 100 }),
      subjectService.getAllSubjects({ limit: 100 }),
      categoryService.getAllCategories({ limit: 100 }),
    ])
      .then(([d, sem, sub, cat]) => {
        if (d.status === 'fulfilled') setDepartments(d.value?.data?.departments || []);
        if (sem.status === 'fulfilled') setSemesters(sem.value?.data?.semesters || []);
        if (sub.status === 'fulfilled') setSubjects(sub.value?.data?.subjects || []);
        if (cat.status === 'fulfilled') setCategories(cat.value?.data?.categories || []);
        if (sub.status === 'rejected') {
          setMetaError('Could not load subjects list. Please refresh.');
        }
      })
      .finally(() => setLoadingMeta(false));
  }, []);

  const handleUpload = async (formData, resetForm) => {
    if (submitting) return;
    setSubmitting(true);
    setUploadProgress(0);
    try {
      await noteService.uploadNote(formData, (progressEvent) => {
        if (progressEvent.total) {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percent);
        }
      });
      toast.success('Note uploaded successfully!');
      resetForm();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to upload note'));
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <DashboardLayout title="Upload Notes">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Share Study Material
            </h2>
            <p className="text-sm text-slate-500">
              Upload PDF, DOC, DOCX, PPT, or PPTX files (max 5 MB) to share with
              your peers.
            </p>
          </div>
        </div>

        {metaError ? <ErrorMessage message={metaError} /> : null}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          {loadingMeta ? (
            <div className="py-10">
              <LoadingSpinner label="Loading subjects and categories..." />
            </div>
          ) : (
            <NoteUploadForm
              departments={departments}
              semesters={semesters}
              subjects={subjects}
              categories={categories}
              onSubmit={handleUpload}
              submitting={submitting}
              uploadProgress={uploadProgress}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
