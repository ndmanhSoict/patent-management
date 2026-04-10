import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Box, Paper, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, IconButton, Tooltip, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { categoryApi } from '../../api/userApi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CategoryPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await categoryApi.getAll();
      setCategories(data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi tải danh mục');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setFormName('');
    setFormDesc('');
    setDialogOpen(true);
  };

  const openEdit = (cat) => {
    setEditTarget(cat);
    setFormName(cat.name);
    setFormDesc(cat.description || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setFormLoading(true);
    try {
      if (editTarget) {
        await categoryApi.update(editTarget.id, { name: formName, description: formDesc });
      } else {
        await categoryApi.create({ name: formName, description: formDesc });
      }
      setDialogOpen(false);
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi lưu danh mục');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await categoryApi.remove(deleteTarget.id);
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi xóa danh mục');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Danh mục lĩnh vực
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Thêm danh mục
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Paper variant="outlined">
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell>#</TableCell>
                  <TableCell>Tên danh mục</TableCell>
                  <TableCell>Mô tả</TableCell>
                  <TableCell>Số bằng</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">Chưa có danh mục nào</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  categories.map((cat, idx) => (
                    <TableRow key={cat.id} hover>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>
                        <Typography fontWeight={500}>{cat.name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {cat.description || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>{cat.patent_count ?? '—'}</TableCell>
                      <TableCell align="center">
                        <Tooltip title="Chỉnh sửa">
                          <IconButton size="small" onClick={() => openEdit(cat)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Xóa">
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(cat)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editTarget ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth required
            label="Tên danh mục"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            margin="normal"
            autoFocus
          />
          <TextField
            fullWidth
            label="Mô tả"
            value={formDesc}
            onChange={(e) => setFormDesc(e.target.value)}
            margin="normal"
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={formLoading}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={formLoading || !formName.trim()}
          >
            {formLoading ? 'Đang lưu...' : editTarget ? 'Lưu thay đổi' : 'Thêm'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa danh mục"
        message={`Bạn có chắc muốn xóa danh mục "${deleteTarget?.name}"?`}
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Container>
  );
};

export default CategoryPage;
