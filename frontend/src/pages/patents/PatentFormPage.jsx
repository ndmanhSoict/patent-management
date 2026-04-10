import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Container, Typography, Paper, Grid, TextField, Button, MenuItem,
  Alert, Breadcrumbs, Link, CircularProgress, IconButton, Chip,
  ImageList, ImageListItem, ImageListItemBar, Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import usePatents from '../../hooks/usePatents';
import { patentApi } from '../../api/patentApi';

const CURRENT_YEAR = new Date().getFullYear();

const emptyForm = {
  title: '',
  code: '',
  year: CURRENT_YEAR,
  category_id: '',
  description: '',
  author_ids: [],
};

const PatentFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { fetchPatent, createPatent, updatePatent, loading, error } = usePatents();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]); // existing images
  const [uploadFiles, setUploadFiles] = useState([]); // new files to upload
  const [uploadPreviews, setUploadPreviews] = useState([]);
  const [authorInput, setAuthorInput] = useState('');
  const [authors, setAuthors] = useState([]); // { name } objects for display
  const [submitError, setSubmitError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Load categories
  useEffect(() => {
    patentApi.getCategories()
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {});
  }, []);

  // Load patent for edit
  useEffect(() => {
    if (!isEdit) return;
    fetchPatent(id).then((p) => {
      if (!p) return;
      setForm({
        title: p.title || '',
        code: p.code || '',
        year: p.year || CURRENT_YEAR,
        category_id: p.category_id || '',
        description: p.description || '',
        author_ids: p.authors?.map((a) => a.id) || [],
      });
      setImages(p.images || []);
      setAuthors(p.authors || []);
    });
  }, [id, isEdit]); // eslint-disable-line

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setUploadFiles((prev) => [...prev, ...files]);
    const previews = files.map((f) => URL.createObjectURL(f));
    setUploadPreviews((prev) => [...prev, ...previews]);
    e.target.value = '';
  };

  const removeUploadPreview = (idx) => {
    URL.revokeObjectURL(uploadPreviews[idx]);
    setUploadFiles((prev) => prev.filter((_, i) => i !== idx));
    setUploadPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteExistingImage = async (imageId) => {
    try {
      await patentApi.deleteImage(id, imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch {
      setSubmitError('Không thể xóa ảnh');
    }
  };

  const addAuthor = () => {
    const name = authorInput.trim();
    if (!name) return;
    setAuthors((prev) => [...prev, { name }]);
    setAuthorInput('');
  };

  const removeAuthor = (idx) => {
    setAuthors((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.code || !form.year) {
      setSubmitError('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }
    setSubmitLoading(true);
    setSubmitError('');

    const payload = {
      ...form,
      year: parseInt(form.year),
      category_id: form.category_id || undefined,
      authors: authors.map((a) => a.name),
    };

    let result;
    if (isEdit) {
      result = await updatePatent(id, payload);
    } else {
      result = await createPatent(payload);
    }

    if (!result.success) {
      setSubmitError(result.message);
      setSubmitLoading(false);
      return;
    }

    const patentId = result.data?.id || id;

    // Upload new images
    if (uploadFiles.length > 0) {
      setUploadingImages(true);
      for (const file of uploadFiles) {
        const fd = new FormData();
        fd.append('image', file);
        try {
          await patentApi.uploadImage(patentId, fd);
        } catch {
          // continue even if one image fails
        }
      }
      setUploadingImages(false);
    }

    setSubmitLoading(false);
    navigate(`/patents/${patentId}`);
  };

  const busy = submitLoading || uploadingImages;

  return (
    <Container maxWidth="lg">
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/patents" underline="hover" color="inherit">
          Bằng sáng chế
        </Link>
        {isEdit && (
          <Link component={RouterLink} to={`/patents/${id}`} underline="hover" color="inherit">
            Chi tiết
          </Link>
        )}
        <Typography color="text.primary">{isEdit ? 'Chỉnh sửa' : 'Thêm mới'}</Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
          Quay lại
        </Button>
        <Typography variant="h5" fontWeight={700}>
          {isEdit ? 'Chỉnh sửa bằng sáng chế' : 'Thêm bằng sáng chế mới'}
        </Typography>
      </Box>

      {(submitError || error) && (
        <Alert severity="error" sx={{ mb: 2 }}>{submitError || error}</Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Grid container spacing={3}>
          {/* Left column - main info */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Thông tin cơ bản
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <TextField
                fullWidth required
                label="Tiêu đề bằng sáng chế"
                name="title"
                value={form.title}
                onChange={handleChange}
                margin="normal"
                multiline
                rows={2}
              />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth required
                    label="Mã số bằng"
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    margin="normal"
                    placeholder="VD: VN123456"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth required
                    label="Năm đăng ký"
                    name="year"
                    type="number"
                    value={form.year}
                    onChange={handleChange}
                    margin="normal"
                    inputProps={{ min: 1900, max: CURRENT_YEAR + 1 }}
                  />
                </Grid>
              </Grid>
              <TextField
                fullWidth select
                label="Lĩnh vực / Danh mục"
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                margin="normal"
              >
                <MenuItem value="">-- Không chọn --</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                label="Mô tả"
                name="description"
                value={form.description}
                onChange={handleChange}
                margin="normal"
                multiline
                rows={5}
                placeholder="Mô tả chi tiết về bằng sáng chế..."
              />
            </Paper>

            {/* Authors */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Tác giả
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Tên tác giả"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAuthor())}
                  placeholder="Nhấn Enter hoặc bấm Thêm"
                />
                <Button variant="outlined" startIcon={<AddIcon />} onClick={addAuthor}>
                  Thêm
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {authors.map((a, idx) => (
                  <Chip
                    key={idx}
                    label={a.name}
                    onDelete={() => removeAuthor(idx)}
                  />
                ))}
                {authors.length === 0 && (
                  <Typography variant="caption" color="text.disabled">
                    Chưa có tác giả
                  </Typography>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Right column - images */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Hình ảnh
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {/* Upload button */}
              <Button
                component="label"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                fullWidth
                sx={{ mb: 2 }}
              >
                Chọn ảnh
                <input type="file" hidden multiple accept="image/*" onChange={handleFileSelect} />
              </Button>

              {/* Existing images (edit mode) */}
              {images.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                    Ảnh hiện tại
                  </Typography>
                  <ImageList cols={2} gap={6}>
                    {images.map((img) => (
                      <ImageListItem key={img.id} sx={{ borderRadius: 1, overflow: 'hidden' }}>
                        <img
                          src={`/uploads/${img.filename}`}
                          alt={img.filename}
                          style={{ objectFit: 'cover', height: 100, width: '100%' }}
                        />
                        <ImageListItemBar
                          actionIcon={
                            <IconButton
                              size="small"
                              sx={{ color: 'white' }}
                              onClick={() => handleDeleteExistingImage(img.id)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          }
                        />
                      </ImageListItem>
                    ))}
                  </ImageList>
                </Box>
              )}

              {/* New image previews */}
              {uploadPreviews.length > 0 && (
                <Box>
                  <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                    Ảnh mới ({uploadPreviews.length})
                  </Typography>
                  <ImageList cols={2} gap={6}>
                    {uploadPreviews.map((url, idx) => (
                      <ImageListItem key={idx} sx={{ borderRadius: 1, overflow: 'hidden' }}>
                        <img
                          src={url}
                          alt={`preview-${idx}`}
                          style={{ objectFit: 'cover', height: 100, width: '100%' }}
                        />
                        <ImageListItemBar
                          actionIcon={
                            <IconButton
                              size="small"
                              sx={{ color: 'white' }}
                              onClick={() => removeUploadPreview(idx)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          }
                        />
                      </ImageListItem>
                    ))}
                  </ImageList>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Submit */}
        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={() => navigate(-1)} disabled={busy}>
            Hủy
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={busy}
            startIcon={busy ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {busy
              ? uploadingImages
                ? 'Đang tải ảnh...'
                : 'Đang lưu...'
              : isEdit
              ? 'Lưu thay đổi'
              : 'Thêm bằng sáng chế'}
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default PatentFormPage;
