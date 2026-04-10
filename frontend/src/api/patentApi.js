import api from './axiosConfig';

export const patentApi = {
  // List / search
  getPatents: (params) => api.get('/patents', { params }),
  search: (params) => api.get('/patents/search', { params }),

  // Single
  getById: (id) => api.get(`/patents/${id}`),

  // CRUD
  create: (data) => api.post('/patents', data),
  update: (id, data) => api.put(`/patents/${id}`, data),
  remove: (id) => api.delete(`/patents/${id}`),

  // Images
  uploadImage: (id, formData) =>
    api.post(`/patents/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteImage: (id, imageId) => api.delete(`/patents/${id}/images/${imageId}`),

  // PDF export
  exportListPDF: (params) =>
    api.get('/patents/export/pdf', {
      params,
      responseType: 'blob',
    }),
  exportDetailPDF: (id) =>
    api.get(`/patents/${id}/export/pdf`, { responseType: 'blob' }),

  // Categories (for dropdowns)
  getCategories: () => api.get('/categories'),
};
