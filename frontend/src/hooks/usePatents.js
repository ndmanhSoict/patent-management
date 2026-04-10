import { useState, useCallback } from 'react';
import { patentApi } from '../api/patentApi';

const usePatents = () => {
  const [patents, setPatents] = useState([]);
  const [patent, setPatent] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPatents = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await patentApi.getPatents({
        page: pagination.page,
        limit: pagination.limit,
        ...params,
      });
      setPatents(data.data?.patents || data.data || []);
      if (data.data?.pagination) setPagination(data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi tải danh sách bằng sáng chế');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  const fetchPatent = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await patentApi.getById(id);
      setPatent(data.data);
      return data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi tải chi tiết bằng sáng chế');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createPatent = useCallback(async (patentData) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await patentApi.create(patentData);
      return { success: true, data: data.data };
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi tạo bằng sáng chế';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePatent = useCallback(async (id, patentData) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await patentApi.update(id, patentData);
      return { success: true, data: data.data };
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi cập nhật bằng sáng chế';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePatent = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await patentApi.remove(id);
      setPatents((prev) => prev.filter((p) => p.id !== id));
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi xóa bằng sáng chế';
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const changePage = useCallback((page, limit) => {
    setPagination((prev) => ({ ...prev, page, limit: limit ?? prev.limit }));
  }, []);

  return {
    patents,
    patent,
    pagination,
    loading,
    error,
    fetchPatents,
    fetchPatent,
    createPatent,
    updatePatent,
    deletePatent,
    changePage,
  };
};

export default usePatents;
