import { useState, useCallback } from 'react';
import { patentApi } from '../api/patentApi';

const INITIAL_PARAMS = {
  q: '',
  author: '',
  category_id: '',
  year_from: '',
  year_to: '',
  sort: 'year_desc',
  page: 1,
  limit: 20,
};

const useSearch = () => {
  const [params, setParams] = useState(INITIAL_PARAMS);
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const search = useCallback(async (overrideParams = {}) => {
    const searchParams = { ...params, ...overrideParams };
    setParams(searchParams);
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      // Strip empty fields
      const cleaned = Object.fromEntries(
        Object.entries(searchParams).filter(([, v]) => v !== '' && v !== null && v !== undefined)
      );
      const { data } = await patentApi.search(cleaned);
      setResults(data.data?.patents || data.data || []);
      if (data.data?.pagination) setPagination(data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi tìm kiếm');
    } finally {
      setLoading(false);
    }
  }, [params]);

  const updateParams = useCallback((updates) => {
    setParams((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetParams = useCallback(() => {
    setParams(INITIAL_PARAMS);
    setResults([]);
    setHasSearched(false);
  }, []);

  return {
    params,
    results,
    pagination,
    loading,
    error,
    hasSearched,
    search,
    updateParams,
    resetParams,
  };
};

export default useSearch;
