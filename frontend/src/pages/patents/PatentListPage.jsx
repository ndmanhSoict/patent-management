import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Typography, Button, Grid, ToggleButtonGroup, ToggleButton,
  Alert, Pagination, Stack,
} from '@mui/material';
import ViewListIcon from '@mui/icons-material/ViewList';
import GridViewIcon from '@mui/icons-material/GridView';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SearchBar from '../../components/patents/SearchBar';
import AdvancedSearch from '../../components/patents/AdvancedSearch';
import PatentTable from '../../components/patents/PatentTable';
import PatentCard from '../../components/patents/PatentCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PDFExportButton from '../../components/common/PDFExportButton';
import useAuth from '../../hooks/useAuth';
import useSearch from '../../hooks/useSearch';
import usePatents from '../../hooks/usePatents';

const PatentListPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState('table');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { params, results, pagination, loading, error, hasSearched, search, updateParams, resetParams } = useSearch();
  const { deletePatent } = usePatents();

  // Initialize from URL params
  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q) {
      updateParams({ q });
      search({ q });
    } else {
      search({});
    }
  }, []); // eslint-disable-line

  const handleBasicSearch = useCallback((q) => {
    updateParams({ q, page: 1 });
    setSearchParams(q ? { q } : {});
    search({ q, page: 1 });
  }, [updateParams, setSearchParams, search]);

  const handleAdvancedSearch = useCallback(() => {
    search({ page: 1 });
  }, [search]);

  const handleReset = useCallback(() => {
    resetParams();
    setSearchParams({});
  }, [resetParams, setSearchParams]);

  const handleSort = useCallback((field) => {
    const newSort = params.sort === `${field}_asc` ? `${field}_desc` : `${field}_asc`;
    updateParams({ sort: newSort });
    search({ sort: newSort });
  }, [params.sort, updateParams, search]);

  const handlePageChange = useCallback((_, newPage) => {
    updateParams({ page: newPage });
    search({ page: newPage });
  }, [updateParams, search]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    const result = await deletePatent(deleteTarget.id);
    setDeleteLoading(false);
    if (result.success) {
      setDeleteTarget(null);
      search({ page: 1 });
    }
  };

  const canEdit = user?.role === 'admin' || user?.role === 'staff';
  const totalPages = Math.ceil((pagination.total || 0) / (pagination.limit || 20));

  return (
    <Container maxWidth="xl">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Bằng Sáng Chế
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <PDFExportButton searchParams={params} />
          {canEdit && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/patents/new')}
            >
              Thêm mới
            </Button>
          )}
        </Box>
      </Box>

      {/* Search */}
      <Box sx={{ mb: 1 }}>
        <SearchBar
          onSearch={handleBasicSearch}
          onToggleAdvanced={() => setShowAdvanced((v) => !v)}
          showAdvanced={showAdvanced}
          initialValue={params.q}
        />
        <AdvancedSearch
          open={showAdvanced}
          params={params}
          onChange={updateParams}
          onSearch={handleAdvancedSearch}
          onReset={handleReset}
        />
      </Box>

      {/* View toggle */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(_, v) => v && setViewMode(v)}
          size="small"
        >
          <ToggleButton value="table"><ViewListIcon /></ToggleButton>
          <ToggleButton value="grid"><GridViewIcon /></ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Results */}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? (
        <LoadingSpinner />
      ) : viewMode === 'table' ? (
        <PatentTable
          patents={results}
          total={pagination.total || 0}
          page={(pagination.page || 1) - 1}
          rowsPerPage={pagination.limit || 20}
          onPageChange={(_, p) => handlePageChange(_, p + 1)}
          onRowsPerPageChange={(e) => { updateParams({ limit: parseInt(e.target.value), page: 1 }); search({ limit: parseInt(e.target.value), page: 1 }); }}
          onSort={handleSort}
          onDelete={(p) => setDeleteTarget(p)}
        />
      ) : (
        <>
          <Grid container spacing={2}>
            {results.length === 0 && hasSearched && (
              <Grid item xs={12}>
                <Typography color="text.secondary" align="center" sx={{ py: 6 }}>
                  Không tìm thấy kết quả
                </Typography>
              </Grid>
            )}
            {results.map((p) => (
              <Grid item key={p.id} xs={12} sm={6} md={4} lg={3}>
                <PatentCard patent={p} />
              </Grid>
            ))}
          </Grid>
          {totalPages > 1 && (
            <Stack alignItems="center" sx={{ mt: 3 }}>
              <Pagination
                count={totalPages}
                page={pagination.page || 1}
                onChange={handlePageChange}
                color="primary"
              />
            </Stack>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa bằng sáng chế"
        message={`Bạn có chắc muốn xóa "${deleteTarget?.title}"? Thao tác này không thể hoàn tác.`}
        loading={deleteLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </Container>
  );
};

export default PatentListPage;
