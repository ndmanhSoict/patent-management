import React, { useState } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert, Link,
  CircularProgress, InputAdornment, IconButton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm_password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.password) {
      setError('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    if (form.password !== form.confirm_password) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }
    if (form.password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register({ full_name: form.full_name, email: form.email, password: form.password });
      setSuccess('Đăng ký thành công! Đang chuyển đến trang đăng nhập...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'grey.100',
        p: 2,
      }}
    >
      <Paper sx={{ p: 4, width: '100%', maxWidth: 460 }} elevation={3}>
        <Typography variant="h5" fontWeight={700} align="center" gutterBottom>
          Đăng ký tài khoản
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            fullWidth label="Họ và tên" name="full_name"
            value={form.full_name} onChange={handleChange}
            margin="normal" required autoFocus
          />
          <TextField
            fullWidth label="Email" name="email" type="email"
            value={form.email} onChange={handleChange}
            margin="normal" required
          />
          <TextField
            fullWidth label="Mật khẩu" name="password"
            type={showPass ? 'text' : 'password'}
            value={form.password} onChange={handleChange}
            margin="normal" required helperText="Tối thiểu 8 ký tự"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPass((v) => !v)} edge="end">
                    {showPass ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <TextField
            fullWidth label="Xác nhận mật khẩu" name="confirm_password"
            type={showPass ? 'text' : 'password'}
            value={form.confirm_password} onChange={handleChange}
            margin="normal" required
          />
          <Button
            fullWidth type="submit" variant="contained" size="large"
            disabled={loading} sx={{ mt: 3, mb: 2 }}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
          >
            {loading ? 'Đang xử lý...' : 'Đăng ký'}
          </Button>
        </Box>

        <Box sx={{ textAlign: 'center' }}>
          <Link component={RouterLink} to="/login" variant="body2">
            Đã có tài khoản? Đăng nhập
          </Link>
        </Box>
      </Paper>
    </Box>
  );
};

export default RegisterPage;
