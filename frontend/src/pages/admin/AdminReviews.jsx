import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, DataTable, EmptyRow, Pagination, Panel } from '../../components/admin/AdminUI';
import { formatDate } from '../../lib/format';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews', { params: { page, limit: 20 } });
      setReviews(data.reviews);
      setPagination(data.pagination);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function toggleVisibility(review) {
    try {
      const { data } = await api.patch(`/admin/reviews/${review._id}/visibility`);
      toast.success(data.message);
      setReviews((current) =>
        current.map((entry) => (entry._id === review._id ? { ...entry, isHidden: !review.isHidden } : entry))
      );
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  async function remove(review) {
    if (!window.confirm('Delete this review permanently? Product ratings will be recalculated.')) return;
    try {
      await api.delete(`/admin/reviews/${review._id}`);
      toast.success('Review deleted');
      load();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  return (
    <div>
      <AdminHeader
        eyebrow="Community"
        title="Reviews"
        description="Moderate customer reviews. Hidden reviews disappear from the storefront and rating averages."
      />

      <div className="mt-4">
        <Panel>
          <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
            <p className="text-[10px] text-muted">{pagination.total} reviews</p>
            <Link to="/shop" className="text-[10px] text-gold underline">View storefront</Link>
          </div>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, index) => <div key={index} className="skeleton h-16 w-full" />)}
            </div>
          ) : (
            <>
              <DataTable columns={['Product', 'Customer', 'Rating', 'Review', 'Date', 'Status', '']}>
                {reviews.length === 0 ? (
                  <EmptyRow colSpan={7}>No reviews yet.</EmptyRow>
                ) : (
                  reviews.map((review) => (
                    <tr key={review._id} className="align-top hover:bg-cream/60">
                      <td className="px-4 py-3">
                        {review.product ? (
                          <Link to={`/product/${review.product.slug}`} target="_blank" className="text-[11px] font-medium hover:text-gold">
                            {review.product.name}
                          </Link>
                        ) : (
                          <span className="text-[11px] text-muted">Deleted product</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[11px]">{review.user?.name || 'Customer'}</p>
                        <p className="text-[10px] text-muted">{review.user?.email}</p>
                        {review.isVerifiedPurchase && (
                          <span className="mt-0.5 inline-block text-[8px] font-semibold uppercase tracking-wide text-[#3F6440]">Verified</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-0.5 text-gold">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <Star key={index} size={10} className={index < review.rating ? 'fill-gold' : 'fill-none text-ink/20'} />
                          ))}
                        </span>
                      </td>
                      <td className="max-w-[320px] px-4 py-3">
                        <p className="text-[11px] font-medium">{review.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-5 text-muted">{review.comment}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[10px] text-muted">{formatDate(review.createdAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] ${review.isHidden ? 'bg-[#F4E3E2] text-[#8A3B36]' : 'bg-[#E7EEE4] text-[#3F6440]'}`}>
                          {review.isHidden ? 'Hidden' : 'Published'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleVisibility(review)}
                            title={review.isHidden ? 'Publish review' : 'Hide review'}
                            className="p-1.5 text-muted hover:text-ink"
                          >
                            {review.isHidden ? <Eye size={14} /> : <EyeOff size={14} />}
                          </button>
                          <button type="button" onClick={() => remove(review)} title="Delete review" className="p-1.5 text-muted hover:text-[#8A3B36]">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </DataTable>
              <Pagination pagination={pagination} onPage={setPage} />
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
