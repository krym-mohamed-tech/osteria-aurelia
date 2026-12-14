import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Edit2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function AdminCategoriesPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name_it: '', name_en: '', sort_order: 0, is_active: true, image_url: '' });
  const [imageFile, setImageFile] = useState(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await api.get('/admin/categories')).data.categories,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append('name_it', form.name_it);
      fd.append('name_en', form.name_en);
      fd.append('sort_order', form.sort_order);
      fd.append('is_active', form.is_active ? '1' : '0');
      if (form.image_url) fd.append('image_url', form.image_url);
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        return (await api.post(`/admin/categories/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
      }
      return (await api.post('/admin/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
    },
    onSuccess: () => {
      toast.success(t('admin.categorySaved'));
      setEditingId(null);
      setForm({ name_it: '', name_en: '', sort_order: 0, is_active: true, image_url: '' });
      setImageFile(null);
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/admin/categories/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-categories'] }),
  });

  return (
    <div>
      <h2 className="mb-4">{t('admin.categories')}</h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="oa-card p-4 mb-4"
      >
        <div className="row g-3 align-items-end">
          <div className="col-md-3"><label className="form-label small">{t('admin.nameItalian')}</label><input className="form-control" value={form.name_it} onChange={(e) => setForm({ ...form, name_it: e.target.value })} required /></div>
          <div className="col-md-3"><label className="form-label small">{t('admin.nameEnglish')}</label><input className="form-control" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} required /></div>
          <div className="col-md-2"><label className="form-label small">{t('admin.sortOrder')}</label><input type="number" className="form-control" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} /></div>
          <div className="col-md-2"><label className="form-label small">{t('admin.image')}</label><input type="file" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} /></div>
          <div className="col-md-2"><button type="submit" className="btn btn-aurelia w-100">{t('common.save')}</button></div>
        </div>
      </form>

      <div className="oa-card p-3">
        <table className="table align-middle mb-0">
          <thead>
            <tr><th>{t('admin.nameItalian')}</th><th>{t('admin.nameEnglish')}</th><th>{t('admin.sortOrder')}</th><th>{t('admin.products')}</th><th className="text-end">{t('common.actions')}</th></tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="fw-semibold">{c.name_it}</td>
                <td>{c.name_en}</td>
                <td>{c.sort_order}</td>
                <td>{c.products_count}</td>
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-dark me-1" onClick={() => { setEditingId(c.id); setForm({ name_it: c.name_it, name_en: c.name_en, sort_order: c.sort_order, is_active: c.is_active, image_url: c.image || '' }); }}><Edit2 size={14} /></button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => deleteMutation.mutate(c.id)}><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
