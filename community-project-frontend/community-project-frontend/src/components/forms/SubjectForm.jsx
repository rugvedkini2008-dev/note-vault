import { useMemo, useState } from 'react';
import FormInput from './FormInput';
import Button from '../common/Button';
import { SUBJECT_OPTIONS } from '../../utils/academicEnums';

export default function SubjectForm({
  initialData = null,
  departments = [],
  semesters = [],
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [form, setForm] = useState({
    departmentId:
      initialData?.departmentId?._id || initialData?.departmentId || '',
    semesterId: initialData?.semesterId?._id || initialData?.semesterId || '',
    subjectName: initialData?.subjectName || '',
    subjectCode: initialData?.subjectCode || '',
    description: initialData?.description || '',
  });
  const [errors, setErrors] = useState({});

  const filteredSemesters = useMemo(() => {
    if (!form.departmentId) return semesters;
    return semesters.filter((sem) => {
      const semDeptId = sem.departmentId?._id || sem.departmentId;
      return String(semDeptId) === String(form.departmentId);
    });
  }, [semesters, form.departmentId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'departmentId') {
        next.semesterId = '';
      } else if (name === 'subjectName') {
        const matched = SUBJECT_OPTIONS.find((s) => s.name === value);
        if (matched && !initialData) {
          next.subjectCode = matched.code;
        }
      }
      return next;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.departmentId) next.departmentId = 'Department is required';
    if (!form.semesterId) next.semesterId = 'Semester is required';
    if (!form.subjectName.trim()) next.subjectName = 'Subject name is required';
    if (!form.subjectCode.trim()) next.subjectCode = 'Subject code is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      departmentId: form.departmentId,
      semesterId: form.semesterId,
      subjectName: form.subjectName.trim(),
      subjectCode: form.subjectCode.trim().toUpperCase(),
      description: form.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="sub-departmentId"
            className="block text-sm font-medium text-slate-700"
          >
            Department<span className="ml-0.5 text-rose-500">*</span>
          </label>
          <select
            id="sub-departmentId"
            name="departmentId"
            value={form.departmentId}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.departmentId
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          >
            <option value="">Select department</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.departmentName} ({dept.departmentCode})
              </option>
            ))}
          </select>
          {errors.departmentId ? (
            <p className="text-xs font-medium text-rose-600">{errors.departmentId}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sub-semesterId"
            className="block text-sm font-medium text-slate-700"
          >
            Semester<span className="ml-0.5 text-rose-500">*</span>
          </label>
          <select
            id="sub-semesterId"
            name="semesterId"
            value={form.semesterId}
            onChange={handleChange}
            disabled={!form.departmentId}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
              errors.semesterId
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          >
            <option value="">
              {form.departmentId ? 'Select semester' : 'Select department first'}
            </option>
            {filteredSemesters.map((sem) => (
              <option key={sem._id} value={sem._id}>
                {sem.semesterName} (Sem {sem.semesterNumber})
              </option>
            ))}
          </select>
          {errors.semesterId ? (
            <p className="text-xs font-medium text-rose-600">{errors.semesterId}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="subjectName"
            className="block text-sm font-medium text-slate-700"
          >
            Subject Name<span className="ml-0.5 text-rose-500">*</span>
          </label>
          <select
            id="subjectName"
            name="subjectName"
            value={form.subjectName}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.subjectName
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          >
            <option value="">Select subject</option>
            {SUBJECT_OPTIONS.map((sub) => (
              <option key={sub.code} value={sub.name}>
                {sub.name}
              </option>
            ))}
          </select>
          {errors.subjectName ? (
            <p className="text-xs font-medium text-rose-600">{errors.subjectName}</p>
          ) : null}
        </div>

        <FormInput
          id="subjectCode"
          name="subjectCode"
          label="Subject Code"
          value={form.subjectCode}
          onChange={handleChange}
          placeholder="e.g. CS201"
          hint="Stored in uppercase"
          error={errors.subjectCode}
          required
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="sub-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="sub-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Optional subject description"
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={submitting}>
          {initialData ? 'Update Subject' : 'Create Subject'}
        </Button>
      </div>
    </form>
  );
}
