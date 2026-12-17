import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import Modal from '../../components/common/Modal';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import CategoryForm from '../../components/forms/CategoryForm';
import { categoryService } from '../../services/categoryService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTo, setReassignTo] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await categoryService.getAllCategories({
        page,
        limit: 10,
        search: search || undefined,
      });
      setCategories(res?.data?.categories || []);
      setPagination(res?.data?.pagination || null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch categories'));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchCategories]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingItem) {
        await categoryService.updateCategory(editingItem._id, payload);
        toast.success('Category updated successfully');
      } else {
        await categoryService.createCategory(payload);
        toast.success('Category created successfully');
      }
      setFormModalOpen(false);
      setEditingItem(null);
      fetchCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save category'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await categoryService.getCategoryById(id);
      setDetailItem(res?.data || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load category details'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryService.deleteCategory(
        deleteTarget._id,
        reassignTo || undefined
      );
      toast.success('Category deleted successfully');
      setDeleteTarget(null);
      setReassignTo('');
      fetchCategories();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete category'));
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'categoryName',
      label: 'Category Name',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.categoryName}</span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="line-clamp-1 max-w-md text-slate-500">
          {row.description || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'actions',
      label: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => handleViewDetails(row._id)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingItem(row);
              setFormModalOpen(true);
            }}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
            title="Edit category"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(row);
              setReassignTo('');
            }}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            title="Delete category"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Category Management">
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Categories</h2>
            <p className="text-sm text-slate-500">
              Organize notes by type (e.g. Lecture Notes, Past Papers, Lab Manuals).
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingItem(null);
              setFormModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>

        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search categories..."
          className="w-full sm:max-w-sm"
        />

        {error ? <ErrorMessage message={error} onRetry={fetchCategories} /> : null}

        <DataTable
          columns={columns}
          data={categories}
          loading={loading}
          emptyIcon={Tag}
          emptyTitle="No categories found"
          emptyDescription="Create categories to help students filter notes."
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <Modal
        open={formModalOpen}
        title={editingItem ? 'Edit Category' : 'Add Category'}
        onClose={() => {
          setFormModalOpen(false);
          setEditingItem(null);
        }}
      >
        <CategoryForm
          key={editingItem?._id || 'new'}
          initialData={editingItem}
          onSubmit={handleSave}
          onCancel={() => {
            setFormModalOpen(false);
            setEditingItem(null);
          }}
          submitting={submitting}
        />
      </Modal>

      <Modal
        open={Boolean(detailItem)}
        title="Category Details"
        onClose={() => setDetailItem(null)}
      >
        {detailItem ? (
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Name</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {detailItem.categoryName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Description</dt>
              <dd className="mt-0.5 text-slate-600">
                {detailItem.description || 'No description provided.'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400 uppercase">Created</dt>
              <dd className="mt-0.5 text-slate-600">
                {formatDate(detailItem.createdAt)}
              </dd>
            </div>
          </dl>
        ) : null}
      </Modal>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        message={`Delete "${deleteTarget?.categoryName}"? If notes still use this category, select a target category below or remove those notes first.`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          setDeleteTarget(null);
          setReassignTo('');
        }}
      />
    </DashboardLayout>
  );
}
