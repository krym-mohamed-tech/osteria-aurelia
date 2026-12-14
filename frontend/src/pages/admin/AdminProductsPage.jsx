import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../api/client';

const EMPTY_FORM = {
  category_id: '', name_it: '', name_en: '', description_it: '', description_en: '',
  ingredients_it: '', ingredients_en: '', price: '', compare_at_price: '', image_url: '',
  is_available: true, is_featured: false, is_bestseller: false, options: [],
};

export default function AdminProductsPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const formatCurrency = (value) => new Intl.NumberFormat(i18n.language, {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value) || 0);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await api.get('/admin/categories')).data.categories,
  });

  const { data: productsRes } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await api.get('/admin/products')).data,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'options') {
          fd.append('options', JSON.stringify(v));
        } else if (typeof v === 'boolean') {
          fd.append(k, v ? '1' : '0');
        } else if (v !== null && v !== undefined && v !== '') {
          fd.append(k, v);
        }
      });
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        return (await api.post(`/admin/products/${editingId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
      }
      return (await api.post('/admin/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
    },
    onSuccess: () => {
      toast.success(t('admin.productSaved'));
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setImageFile(null);
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
    onError: (err) => toast.error(err.response?.data?.message || t('common.error')),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => (await api.delete(`/admin/products/${id}`)).data,
    onSuccess: () => {
      toast.success(t('admin.productDeleted'));
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
  });

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      category_id: p.category_id,
      name_it: p.name_it,
      name_en: p.name_en,
      description_it: p.description_it || '',
      description_en: p.description_en || '',
      ingredients_it: p.ingredients_it || '',
      ingredients_en: p.ingredients_en || '',
      price: p.price,
      compare_at_price: p.compare_at_price || '',
      image_url: p.image || '',
      is_available: p.is_available,
      is_featured: p.is_featured,
      is_bestseller: p.is_bestseller,
      options: p.options || [],
    });
    setShowForm(true);
  };

  const addOptionGroup = () => {
    setForm((prev) => ({
      ...prev,
      options: [...prev.options, { name_it: '', name_en: '', type: 'multiple', is_required: false, values: [] }],
    }));
  };

  const addOptionValue = (optIdx) => {
    const updated = [...form.options];
    updated[optIdx].values.push({ name_it: '', name_en: '', price_modifier: 0 });
    setForm({ ...form, options: updated });
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">{t('admin.products')}</h2>
        <button
          className="btn btn-aurelia btn-sm d-inline-flex align-items-center gap-1"
          onClick={() => {
            setEditingId(null);
            setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || '' });
            setShowForm(!showForm);
          }}
        >
          <Plus size={16} /> {t('common.create')}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="oa-card p-4 mb-4"
        >
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('admin.category')}</label>
              <select className="form-select" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
                <option value="">--</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{i18n.language === 'en' ? c.name_en : c.name_it}</option>)}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('admin.nameItalian')}</label>
              <input className="form-control" value={form.name_it} onChange={(e) => setForm({ ...form, name_it: e.target.value })} required />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">{t('admin.nameEnglish')}</label>
              <input className="form-control" value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">{t('admin.descriptionItalian')}</label>
              <textarea className="form-control" rows="2" value={form.description_it} onChange={(e) => setForm({ ...form, description_it: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">{t('admin.descriptionEnglish')}</label>
              <textarea className="form-control" rows="2" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">{t('admin.price')}</label>
              <input type="number" step="0.01" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">{t('admin.uploadImage')}</label>
              <input type="file" className="form-control" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">{t('admin.orImageUrl')}</label>
              <input className="form-control" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </div>
            <div className="col-12 d-flex gap-4">
              <label className="form-check-label"><input type="checkbox" className="form-check-input me-1" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> {t('admin.available')}</label>
              <label className="form-check-label"><input type="checkbox" className="form-check-input me-1" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> {t('admin.featured')}</label>
              <label className="form-check-label"><input type="checkbox" className="form-check-input me-1" checked={form.is_bestseller} onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })} /> {t('admin.bestseller')}</label>
            </div>

            {/* Product Options Builder */}
            <div className="col-12 border-top pt-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong>{t('admin.optionsExtras')}</strong>
                <button type="button" className="btn btn-sm btn-outline-dark" onClick={addOptionGroup}>+ {t('admin.addOptionGroup')}</button>
              </div>
              {form.options.map((opt, idx) => (
                <div key={idx} className="p-3 border rounded mb-2 bg-light">
                  <div className="row g-2 mb-2">
                    <div className="col-md-4"><input className="form-control form-control-sm" placeholder={t('admin.groupNameItalian')} value={opt.name_it} onChange={(e) => { const u = [...form.options]; u[idx].name_it = e.target.value; setForm({ ...form, options: u }); }} /></div>
                    <div className="col-md-4"><input className="form-control form-control-sm" placeholder={t('admin.groupNameEnglish')} value={opt.name_en} onChange={(e) => { const u = [...form.options]; u[idx].name_en = e.target.value; setForm({ ...form, options: u }); }} /></div>
                    <div className="col-md-2">
                      <select className="form-select form-select-sm" value={opt.type} onChange={(e) => { const u = [...form.options]; u[idx].type = e.target.value; setForm({ ...form, options: u }); }}>
                        <option value="single">{t('admin.single')}</option>
                        <option value="multiple">{t('admin.multiple')}</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <button type="button" className="btn btn-sm btn-outline-primary w-100" onClick={() => addOptionValue(idx)}>+ {t('admin.addValue')}</button>
                    </div>
                  </div>
                  {(opt.values || []).map((val, vIdx) => (
                    <div key={vIdx} className="row g-2 mb-1 ps-3">
                      <div className="col-md-4"><input className="form-control form-control-sm" placeholder={t('admin.choiceItalian')} value={val.name_it} onChange={(e) => { const u = [...form.options]; u[idx].values[vIdx].name_it = e.target.value; setForm({ ...form, options: u }); }} /></div>
                      <div className="col-md-4"><input className="form-control form-control-sm" placeholder={t('admin.choiceEnglish')} value={val.name_en} onChange={(e) => { const u = [...form.options]; u[idx].values[vIdx].name_en = e.target.value; setForm({ ...form, options: u }); }} /></div>
                      <div className="col-md-4"><input type="number" step="0.01" className="form-control form-control-sm" placeholder="+€" value={val.price_modifier} onChange={(e) => { const u = [...form.options]; u[idx].values[vIdx].price_modifier = e.target.value; setForm({ ...form, options: u }); }} /></div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="col-12 d-flex gap-2">
              <button type="submit" className="btn btn-aurelia">{t('common.save')}</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>{t('common.cancel')}</button>
            </div>
          </div>
        </form>
      )}

      <div className="oa-card p-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th>{t('admin.dish')}</th>
                <th>{t('admin.category')}</th>
                <th>{t('admin.price')}</th>
                <th>{t('common.status')}</th>
                <th className="text-end">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {(productsRes?.data || []).map((p) => (
                <tr key={p.id}>
                  <td className="fw-semibold">{i18n.language === 'en' ? p.name_en : p.name_it}</td>
                  <td>{i18n.language === 'en' ? p.category?.name_en : p.category?.name_it}</td>
                  <td>{formatCurrency(p.price)}</td>
                  <td><span className={`badge ${p.is_available ? 'bg-success' : 'bg-secondary'}`}>{p.is_available ? t('admin.active') : t('common.unavailable')}</span></td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-dark me-1" onClick={() => startEdit(p)}><Edit2 size={14} /></button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => deleteMutation.mutate(p.id)}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
