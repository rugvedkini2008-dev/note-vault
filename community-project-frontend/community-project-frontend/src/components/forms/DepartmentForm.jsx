import { useState } from 'react';
import FormInput from './FormInput';
import Button from '../common/Button';
import { DEPARTMENT_OPTIONS } from '../../utils/academicEnums';

export default function DepartmentForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [form, setForm] = useState({
    departmentName: initialData?.departmentName || '',
    departmentCode: initialData?.departmentCode || '',
    description: initialData?.description || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'departmentName') {
        const matched = DEPARTMENT_OPTIONS.find((d) => d.name === value);
        if (matched && !initialData) {
          next.departmentCode = matched.code;
        }
      }
      return next;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.departmentName.trim()) {
      next.departmentName = 'Department name is required';
    }
    if (!form.departmentCode.trim()) {
      next.departmentCode = 'Department code is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      departmentName: form.departmentName.trim(),
      departmentCode: form.departmentCode.trim().toUpperCase(),
      description: form.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label
          htmlFor="departmentName"
          className="block text-sm font-medium text-slate-700"
        >
          Department Name<span className="ml-0.5 text-rose-500">*</span>
        </label>
        <select
          id="departmentName"
          name="departmentName"
          value={form.departmentName}
          onChange={handleChange}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
            errors.departmentName
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
          }`}
        >
          <option value="">Select department</option>
          {DEPARTMENT_OPTIONS.map((dept) => (
            <option key={dept.code} value={dept.name}>
              {dept.name}
            </option>
          ))}
        </select>
        {errors.departmentName ? (
          <p className="text-xs font-medium text-rose-600">{errors.departmentName}</p>
        ) : null}
      </div>

      <FormInput
        id="departmentCode"
        name="departmentCode"
        label="Department Code"
        value={form.departmentCode}
        onChange={handleChange}
        placeholder="e.g. CSE"
        hint="Automatically stored in uppercase"
        error={errors.departmentCode}
        required
      />

      <div className="space-y-1.5">
        <label
          htmlFor="dept-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="dept-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Optional department description"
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
          {initialData ? 'Update Department' : 'Create Department'}
        </Button>
      </div>
    </form>
  );
}
