import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, TableSortLabel, Paper, Chip, IconButton, Tooltip,
  Box, Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const COLUMNS = [
  { id: 'code', label: 'Mã số', sortable: true, width: 130 },
  { id: 'title', label: 'Tiêu đề', sortable: true },
  { id: 'year', label: 'Năm', sortable: true, width: 80 },
  { id: 'category', label: 'Lĩnh vực', sortable: false, width: 160 },
  { id: 'authors', label: 'Tác giả', sortable: false },
  { id: 'actions', label: 'Thao tác', sortable: false, width: 120, align: 'center' },
];

const PatentTable = ({
  patents = [],
  total = 0,
  page = 0,
  rowsPerPage = 20,
  orderBy = '',
  order = 'desc',
  onPageChange,
  onRowsPerPageChange,
  onSort,
  onDelete,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = user?.role === 'admin' || user?.role === 'staff';
  const canDelete = user?.role === 'admin';

  return (
    <Paper variant="outlined">
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              {COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align}
                  width={col.width}
                  sortDirection={orderBy === col.id ? order : false}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={orderBy === col.id}
                      direction={orderBy === col.id ? order : 'asc'}
                      onClick={() => onSort?.(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {patents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">Không có dữ liệu</Typography>
                </TableCell>
              </TableRow>
            ) : (
              patents.map((patent) => (
                <TableRow key={patent.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">{patent.code}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                      onClick={() => navigate(`/patents/${patent.id}`)}
                    >
                      {patent.title}
                    </Typography>
                  </TableCell>
                  <TableCell>{patent.year}</TableCell>
                  <TableCell>
                    {patent.category?.name && (
                      <Chip label={patent.category.name} size="small" variant="outlined" />
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {patent.authors?.map((a) => a.name).join(', ') || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <Tooltip title="Xem chi tiết">
                        <IconButton size="small" onClick={() => navigate(`/patents/${patent.id}`)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {canEdit && (
                        <Tooltip title="Chỉnh sửa">
                          <IconButton size="small" onClick={() => navigate(`/patents/${patent.id}/edit`)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {canDelete && (
                        <Tooltip title="Xóa">
                          <IconButton size="small" color="error" onClick={() => onDelete?.(patent)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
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
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        labelRowsPerPage="Số hàng:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
      />
    </Paper>
  );
};

export default PatentTable;
