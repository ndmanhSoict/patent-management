import React, { useEffect, useState } from 'react';
import {
  Box, Container, Typography, Paper, Grid, Chip, Button, Divider,
  Alert, Breadcrumbs, Link, ImageList, ImageListItem, Skeleton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import usePatents from '../../hooks/usePatents';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import PDFExportButton from '../../components/common/PDFExportButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DetailRow = ({ label, value, chip }) => (
  <Box sx={{ display: 'flex', py: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
    <Typography variant="body2" color="text.secondary" sx={{ width: 160, flexShrink: 0 }}>
      {label}
    </Typography>
    {chip ? (
      <Chip label={value} size="small" />
    ) : (
      <Typography variant="body2" fontWeight={500}>{value || '—'}</Typography>
    )}
  </Box>
);

const PatentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patent, loading, error, fetchPatent, deletePatent } = usePatents();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => { fetchPatent(id); }, [id]); // eslint-disable-line

  const handleDelete = async () => {
    setDeleteLoading(true);
    const result = await deletePatent(id);
    setDeleteLoading(false);
    if (result.success) navigate('/patents');
  };

  const canEdit = user?.role === 'admin' || user?.role === 'staff';
  const canDelete = user?.role === 'admin';

  if (loading) return <LoadingSpinner />;
  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
  if (!patent) return null;

  return (
    <Container maxWidth="lg">
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/patents" underline="hover" color="inherit">
          Bằng sáng chế
        </Link>
        <Typography color="text.primary" noWrap sx={{ maxWidth: 300 }}>
          {patent.title}
        </Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 1 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          Quay lại
        </Button>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <PDFExportButton patentId={id} />
          {canEdit && (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/patents/${id}/edit`)}
            >
              Chỉnh sửa
            </Button>
          )}
          {canDelete && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => setDeleteOpen(true)}
            >
              Xóa
            </Button>
          )}
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main info */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              {patent.title}
            </Typography>
            {patent.category?.name && (
              <Chip label={patent.category.name} color="primary" size="small" sx={{ mb: 2 }} />
            )}
            <Divider sx={{ mb: 2 }} />
            <DetailRow label="Mã số bằng" value={patent.code} />
            <DetailRow label="Năm đăng ký" value={patent.year} />
            <DetailRow label="Lĩnh vực" value={patent.category?.name} />
            <DetailRow
              label="Tác giả"
              value={patent.authors?.map((a) => a.name).join(', ')}
            />
            {patent.description && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Mô tả
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                  {patent.description}
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Images */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Hình ảnh ({patent.images?.length ?? 0})
            </Typography>
            {patent.images?.length > 0 ? (
              <ImageList cols={2} gap={8}>
                {patent.images.map((img) => (
                  <ImageListItem
                    key={img.id}
                    sx={{ cursor: 'pointer', borderRadius: 1, overflow: 'hidden' }}
                    onClick={() => setLightbox(`/uploads/${img.filename}`)}
                  >
                    <img
                      src={`/uploads/${img.filename}`}
                      alt={img.filename}
                      loading="lazy"
                      style={{ objectFit: 'cover', height: 120, width: '100%' }}
                    />
                  </ImageListItem>
                ))}
              </ImageList>
            ) : (
              <Box
                sx={{
                  height: 120,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.100',
                  borderRadius: 1,
                }}
              >
                <Typography color="text.disabled" variant="body2">Không có ảnh</Typography>
              </Box>
            )}
          </Paper>

          {/* Audit */}
          {patent.created_at && (
            <Paper sx={{ p: 2, mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Thông tin hệ thống
              </Typography>
              <DetailRow label="Ngày tạo" value={new Date(patent.created_at).toLocaleDateString('vi-VN')} />
              {patent.updated_at && (
                <DetailRow label="Cập nhật" value={new Date(patent.updated_at).toLocaleDateString('vi-VN')} />
              )}
            </Paper>
          )}
        </Grid>
      </Grid>

      {/* Simple lightbox */}
      {lightbox && (
        <Box
          onClick={() => setLightbox(null)}
          sx={{
            position: 'fixed', inset: 0, bgcolor: 'rgba(0,0,0,0.85)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, cursor: 'zoom-out',
          }}
        >
          <img
            src={lightbox}
            alt="preview"
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 8 }}
          />
        </Box>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Xóa bằng sáng chế"
        message={`Bạn có chắc muốn xóa "${patent.title}"?`}
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </Container>
  );
};

export default PatentDetailPage;
