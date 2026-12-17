import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Pencil, Send, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import ErrorMessage from '../common/ErrorMessage';
import Pagination from '../common/Pagination';
import ConfirmationModal from '../common/ConfirmationModal';
import { useAuth } from '../../hooks/useAuth';
import { commentService } from '../../services/commentService';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/helpers';

const MAX_COMMENT_LENGTH = 1000;

export default function CommentSection({ noteId }) {
  const { user, role } = useAuth();
  const [comments, setComments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newComment, setNewComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComments = useCallback(async (targetPage = page) => {
    try {
      const res = await commentService.getNoteComments(noteId, {
        page: targetPage,
        limit: 10,
      });
      setComments(res?.data?.comments || []);
      setPagination(res?.data?.pagination || null);
      setError('');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load comments'));
    } finally {
      setLoading(false);
    }
  }, [noteId, page]);

  useEffect(() => {
    let active = true;
    commentService
      .getNoteComments(noteId, { page, limit: 10 })
      .then((res) => {
        if (!active) return;
        setComments(res?.data?.comments || []);
        setPagination(res?.data?.pagination || null);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to load comments'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [noteId, page]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (!trimmed) {
      setFormError('Please enter a comment before posting.');
      return;
    }
    if (trimmed.length > MAX_COMMENT_LENGTH) {
      setFormError(`Comment cannot exceed ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await commentService.addComment(noteId, trimmed);
      setNewComment('');
      toast.success('Comment added');
      setPage(1);
      fetchComments(1);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to add comment'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (commentId) => {
    const trimmed = editText.trim();
    if (!trimmed) {
      toast.error('Comment cannot be empty');
      return;
    }
    if (trimmed.length > MAX_COMMENT_LENGTH) {
      toast.error(`Comment cannot exceed ${MAX_COMMENT_LENGTH} characters`);
      return;
    }

    setSavingEdit(true);
    try {
      await commentService.updateComment(commentId, trimmed);
      toast.success('Comment updated');
      setEditingId(null);
      setEditText('');
      fetchComments(page);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update comment'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const ownerId = deleteTarget.userId?._id || deleteTarget.userId;
      const isOwn = String(ownerId) === String(user?._id);
      if (isOwn) {
        await commentService.deleteComment(deleteTarget._id);
      } else if (role === 'admin') {
        await commentService.adminDeleteComment(deleteTarget._id);
      }
      toast.success('Comment deleted');
      setDeleteTarget(null);
      fetchComments(page);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete comment'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Comments {pagination?.total !== undefined ? `(${pagination.total})` : ''}
          </h3>
        </div>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleAddComment} className="mb-6 space-y-2.5">
        <textarea
          rows={3}
          value={newComment}
          maxLength={MAX_COMMENT_LENGTH}
          onChange={(e) => {
            setNewComment(e.target.value);
            if (formError) setFormError('');
          }}
          placeholder="Ask a question or share feedback on these notes..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            {formError ? (
              <p className="text-xs font-medium text-rose-600">{formError}</p>
            ) : (
              <p className="text-xs text-slate-400">
                {newComment.length}/{MAX_COMMENT_LENGTH} characters
              </p>
            )}
          </div>
          <Button type="submit" size="sm" loading={submitting}>
            <Send className="h-3.5 w-3.5" />
            Post Comment
          </Button>
        </div>
      </form>

      {error ? (
        <ErrorMessage
          message={error}
          onRetry={() => {
            setLoading(true);
            fetchComments(page);
          }}
        />
      ) : loading ? (
        <div className="py-8">
          <LoadingSpinner label="Loading comments..." />
        </div>
      ) : comments.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No comments yet"
          description="Be the first to share a thought or question about this note."
        />
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-slate-100">
            {comments.map((comment) => {
              const ownerId = comment.userId?._id || comment.userId;
              const isOwner = String(ownerId) === String(user?._id);
              const canDelete = isOwner || role === 'admin';
              const isEditing = editingId === comment._id;
              const wasEdited =
                comment.updatedAt &&
                comment.createdAt &&
                comment.updatedAt !== comment.createdAt;

              return (
                <li key={comment._id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                        {(comment.userId?.fullname || comment.userId?.username || 'U')
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {comment.userId?.fullname || 'Unknown User'}
                          {comment.userId?.username ? (
                            <span className="ml-1.5 text-xs font-normal text-slate-500">
                              @{comment.userId.username}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDate(comment.createdAt)}
                          {wasEdited ? ' • edited' : ''}
                        </p>
                      </div>
                    </div>

                    {!isEditing && (isOwner || canDelete) ? (
                      <div className="flex items-center gap-1">
                        {isOwner ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(comment._id);
                              setEditText(comment.commentText);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                            title="Edit comment"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(comment)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete comment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-2 pl-10">
                      <textarea
                        rows={2}
                        maxLength={MAX_COMMENT_LENGTH}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          loading={savingEdit}
                          onClick={() => handleSaveEdit(comment._id)}
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={savingEdit}
                          onClick={() => {
                            setEditingId(null);
                            setEditText('');
                          }}
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 whitespace-pre-line pl-10 text-sm text-slate-700">
                      {comment.commentText}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Comment?"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
