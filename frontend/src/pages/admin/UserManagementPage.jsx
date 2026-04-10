import React, { useEffect, useState, useCallback } from 'react';
import {
  Container, Typography, Box, Paper, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, TablePagination, Chip, IconButton,
  Tooltip, TextField, MenuItem, Alert, Switch, FormControlLabel,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Select,
  FormControl, InputLabel,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { userApi } from '../../api/userApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ROLE_COLORS = { admin: 'error', staff: 'primary', user: 'default' };
const ROLE_LABELS = { admin: 'Quản trị', staff: 'Nhân viên', user: 'Người dùng' };

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [roleDialog, setRoleDialog] = useState(null); // { user, newRole }

  const loadUsers = useCallback(async (p = page, rpp = rowsPerPage, q = search) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await userApi.getUsers({ page: p + 1, limit: rpp, q });
      setUsers(data.data?.users || data.data || []);
      setTotal(data.data?.pagination?.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search]);

  useEffect(() => { loadUsers(); }, []); // eslint-disable-line

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    loadUsers(0, rowsPerPage, search);
  };

  const handleToggleLock = async (userId) => {
    try {
      await userApi.toggleLock(userId);
      setUsers((prev) =>
        prev.map((u) => u.id === userId ? { ...u, is_locked: !u.is_locked } : u)
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi thay đổi trạng thái tài khoản');
    }
  };

  const handleRoleChange = async () => {
    if (!roleDialog) return;
    try {
      await userApi.updateRole(roleDialog.user.id, roleDialog.newRole);
      setUsers((prev) =>
        prev.map((u) => u.id === roleDialog.user.id ? { ...u, role: roleDialog.newRole } : u)
      );
      setRoleDialog(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi phân quyền');
    }
  };

  return (
    <Container maxWidth="xl">
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>
        Quản lý người dùng
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Search */}
      <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <TextField
          size="small"
          placeholder="Tìm theo tên, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 320 }}
          InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
        />
        <Button type="submit" variant="contained">Tìm</Button>
      </Box>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <Paper variant="outlined">
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell>Họ tên</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Vai trò</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Ngày tạo</TableCell>
                  <TableCell align="center">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">Không có dữ liệu</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>{u.full_name}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{u.email}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={ROLE_LABELS[u.role] ?? u.role}
                          color={ROLE_COLORS[u.role] ?? 'default'}
                          size="small"
                          onClick={() => setRoleDialog({ user: u, newRole: u.role })}
                          sx={{ cursor: 'pointer' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={u.is_locked ? 'Đã khóa' : 'Hoạt động'}
                          color={u.is_locked ? 'error' : 'success'}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {u.created_at ? new Date(u.created_at).toLocaleDateString('vi-VN') : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title={u.is_locked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}>
                          <IconButton
                            size="small"
                            color={u.is_locked ? 'success' : 'error'}
                            onClick={() => handleToggleLock(u.id)}
                          >
                            {u.is_locked ? <LockOpenIcon fontSize="small" /> : <LockIcon fontSize="small" />}
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 20, 50]}
            component="div"
            count={total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, p) => { setPage(p); loadUsers(p, rowsPerPage, search); }}
            onRowsPerPageChange={(e) => { const rpp = parseInt(e.target.value); setRowsPerPage(rpp); setPage(0); loadUsers(0, rpp, search); }}
            labelRowsPerPage="Số hàng:"
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
          />
        </Paper>
      )}

      {/* Role change dialog */}
      <Dialog open={Boolean(roleDialog)} onClose={() => setRoleDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Phân quyền người dùng</DialogTitle>
        <DialogContent>
          <Typography variant="body2" gutterBottom>
            Người dùng: <strong>{roleDialog?.user?.full_name}</strong>
          </Typography>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Vai trò</InputLabel>
            <Select
              value={roleDialog?.newRole ?? ''}
              label="Vai trò"
              onChange={(e) => setRoleDialog((p) => ({ ...p, newRole: e.target.value }))}
            >
              <MenuItem value="user">Người dùng</MenuItem>
              <MenuItem value="staff">Nhân viên</MenuItem>
              <MenuItem value="admin">Quản trị viên</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRoleDialog(null)}>Hủy</Button>
          <Button variant="contained" onClick={handleRoleChange}>Lưu</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserManagementPage;
