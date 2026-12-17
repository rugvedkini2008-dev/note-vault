import { useState } from 'react';
import FormInput from './FormInput';
import Button from '../common/Button';
import { SEMESTER_OPTIONS } from '../../utils/academicEnums';

export default function SemesterForm({
  initialData = null,
  departments = [],
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [form, setForm] = useState({
    departmentId:
      initialData?.departmentId?._id || initialData?.departmentId || '',
    semesterNumber: initialData?.semesterNumber ?? '',
    semesterName: initialData?.semesterName || '',
    academicYear: initialData?.academicYear || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'semesterName') {
        const matched = SEMESTER_OPTIONS.find((s) => s.name === value);
        if (matched) {
          next.semesterNumber = matched.number;
        }
      }
      return next;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.departmentId) next.departmentId = 'Department is required';
    const num = Number(form.semesterNumber);
    if (!form.semesterNumber || !Number.isInteger(num) || num < 1 || num > 12) {
      next.semesterNumber = 'Semester number must be a whole number between 1 and 12';
    }
    if (!form.semesterName.trim()) {
      next.semesterName = 'Semester name is required';
    }
    if (
      form.academicYear.trim() &&
      !/^\d{4}(-\d{2,4})?$/.test(form.academicYear.trim())
    ) {
      next.academicYear = 'Academic year must look like 2025 or 2025-26';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      departmentId: form.departmentId,
      semesterNumber: Number(form.semesterNumber),
      semesterName: form.semesterName.trim(),
      academicYear: form.academicYear.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label
          htmlFor="sem-departmentId"
          className="block text-sm font-medium text-slate-700"
        >
          Department<span className="ml-0.5 text-rose-500">*</span>
        </label>
        <select
          id="sem-departmentId"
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="semesterName"
            className="block text-sm font-medium text-slate-700"
          >
            Semester<span className="ml-0.5 text-rose-500">*</span>
          </label>
          <select
            id="semesterName"
            name="semesterName"
            value={form.semesterName}
            onChange={handleChange}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
              errors.semesterName
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          >
            <option value="">Select semester</option>
            {SEMESTER_OPTIONS.map((sem) => (
              <option key={sem.number} value={sem.name}>
                {sem.name}
              </option>
            ))}
          </select>
          {errors.semesterName ? (
            <p className="text-xs font-medium text-rose-600">{errors.semesterName}</p>
          ) : null}
        </div>

        <FormInput
          id="academicYear"
          name="academicYear"
          label="Academic Year"
          value={form.academicYear}
          onChange={handleChange}
          placeholder="e.g. 2025-26"
          error={errors.academicYear}
        />
      </div>

      <FormInput
        id="semesterNumber"
        name="semesterNumber"
        label="Semester Number"
        type="number"
        value={form.semesterNumber}
        onChange={handleChange}
        placeholder="1 - 12"
        error={errors.semesterNumber}
        required
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={submitting}>
          {initialData ? 'Update Semester' : 'Create Semester'}
        </Button>
      </div>
    </form>
  );
}
