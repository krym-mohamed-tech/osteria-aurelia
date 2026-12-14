import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Check, X } from 'lucide-react';
import api from '../../api/client';

export default function AdminReviewsPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => (await api.get('/admin/reviews')).data,
  });

  const moderateMutation = useMutation({
    mutationFn: async ({ id, is_approved }) => (await api.put(`/admin/reviews/${id}`, { is_approved })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-reviews'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/admin/reviews/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-reviews'] }),
  });

  return (
    <div>
      <h2 className="mb-4">{t('admin.reviews')}</h2>
      <div className="oa-card p-3">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>{t('admin.customer')}</th><th>{t('admin.dish')}</th><th>{t('admin.rating')}</th><th>{t('admin.comment')}</th><th>{t('common.status')}</th><th className="text-end">{t('common.actions')}</th></tr>
          </thead>
          <tbody>
            {(data?.data || []).map((r) => (
              <tr key={r.id}>
                <td>{r.user?.name}</td>
                <td>{r.product?.name_it}</td>
                <td className="text-warning">{'★'.repeat(r.rating)}</td>
                <td className="small">{r.comment}</td>
                <td><span className={`badge ${r.is_approved ? 'bg-success' : 'bg-warning text-dark'}`}>{r.is_approved ? t('admin.approved') : t('admin.awaitingApproval')}</span></td>
                <td className="text-end">
                  <div className="btn-group btn-group-sm">
                    <button className="btn btn-outline-success" onClick={() => moderateMutation.mutate({ id: r.id, is_approved: true })}><Check size={14} /></button>
                    <button className="btn btn-outline-warning" onClick={() => moderateMutation.mutate({ id: r.id, is_approved: false })}><X size={14} /></button>
                    <button className="btn btn-outline-danger" onClick={() => deleteMutation.mutate(r.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
