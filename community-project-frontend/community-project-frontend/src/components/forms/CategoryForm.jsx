import { useState } from 'react';
import Button from '../common/Button';
import { CATEGORY_NAMES } from '../../utils/academicEnums';

export default function CategoryForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [form, setForm] = useState({
    categoryName: initialData?.categoryName || '',
    description: initialData?.description || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.categoryName.trim()) {
      next.categoryName = 'Category name is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      categoryName: form.categoryName.trim(),
      description: form.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <label
          htmlFor="categoryName"
          className="block text-sm font-medium text-slate-700"
        >
          Category Name<span className="ml-0.5 text-rose-500">*</span>
        </label>
        <select
          id="categoryName"
          name="categoryName"
          value={form.categoryName}
          onChange={handleChange}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
            errors.categoryName
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
          }`}
        >
          <option value="">Select category</option>
          {CATEGORY_NAMES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.categoryName ? (
          <p className="text-xs font-medium text-rose-600">{errors.categoryName}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="cat-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="cat-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Optional category description"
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
          {initialData ? 'Update Category' : 'Create Category'}
        </Button>
      </div>
    </form>
  );
}
