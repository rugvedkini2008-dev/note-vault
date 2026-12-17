import { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookmarkService } from '../../services/bookmarkService';
import { getApiErrorMessage } from '../../utils/errorHandler';

export default function BookmarkButton({
  noteId,
  initialBookmarked,
  initialBookmarkId = null,
  variant = 'icon',
  onStatusChange,
}) {
  const [isBookmarked, setIsBookmarked] = useState(Boolean(initialBookmarked));
  const [bookmarkId, setBookmarkId] = useState(initialBookmarkId);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!noteId || initialBookmarked !== undefined) return;
    let active = true;

    bookmarkService
      .checkBookmarkStatus(noteId)
      .then((res) => {
        if (!active) return;
        const data = res?.data;
        setIsBookmarked(Boolean(data?.isBookmarked));
        setBookmarkId(data?.bookmarkId || null);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [noteId, initialBookmarked]);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!noteId || submitting) return;

    setSubmitting(true);
    try {
      if (isBookmarked && bookmarkId) {
        await bookmarkService.removeBookmark(bookmarkId);
        setIsBookmarked(false);
        setBookmarkId(null);
        toast.success('Bookmark removed');
        onStatusChange?.({ isBookmarked: false, bookmarkId: null });
      } else {
        const res = await bookmarkService.addBookmark(noteId);
        const createdId = res?.data?._id || null;
        setIsBookmarked(true);
        setBookmarkId(createdId);
        toast.success('Note bookmarked');
        onStatusChange?.({ isBookmarked: true, bookmarkId: createdId });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update bookmark'));
    } finally {
      setSubmitting(false);
    }
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        disabled={submitting}
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition disabled:opacity-60 ${
          isBookmarked
            ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
        }`}
      >
        <Bookmark
          className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
        />
        {isBookmarked ? 'Bookmarked' : 'Bookmark'}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={submitting}
      onClick={handleToggle}
      title={isBookmarked ? 'Remove bookmark' : 'Bookmark note'}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark note'}
      className={`rounded-lg p-1.5 transition disabled:opacity-60 ${
        isBookmarked
          ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
      }`}
    >
      <Bookmark
        className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
      />
    </button>
  );
}
