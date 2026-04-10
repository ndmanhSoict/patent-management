import React, { useState } from 'react';
import {
  Box, Paper, TextField, Button, Typography, Alert, Link, CircularProgress,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import api from '../../api/axiosConfig';

const ForgotPasswordPage = () => {
  const { forgotPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Forgot password form
  const handleForgot = async (e) => {
    e.preventDefault();
    if (!email) { setError('Vui lòng nhập email'); return; }
    setLoading(true);
    setError('');
    try {
      await forgotPassword(email);
      setMessage('Email đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư.');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi email');
    } finally {
      setLoading(false);
    }
  };

  // Reset password form (when token is present)
  const handleReset = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError('Mật khẩu xác nhận không khớp'); return; }
    if (password.length < 8) { setError('Mật khẩu phải có ít nhất 8 ký tự'); return; }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { token, password });
      setMessage('Đặt lại mật khẩu thành công! Bạn có thể đăng nhập.');
    } catch (err) {
      setError(err.response?.data?.message || 'Token không hợp lệ hoặc đã hết hạn');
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
      <Paper sx={{ p: 4, width: '100%', maxWidth: 420 }} elevation={3}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <EmailIcon sx={{ fontSize: 48, color: 'primary.main' }} />
        </Box>
        <Typography variant="h5" fontWeight={700} align="center" gutterBottom>
          {token ? 'Đặt lại mật khẩu' : 'Quên mật khẩu'}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

        {!message && !token && (
          <Box component="form" onSubmit={handleForgot} noValidate>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Nhập email đăng ký của bạn. Chúng tôi sẽ gửi link đặt lại mật khẩu.
            </Typography>
            <TextField
              fullWidth label="Email" type="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              margin="normal" required autoFocus
            />
            <Button
              fullWidth type="submit" variant="contained" size="large"
              disabled={loading} sx={{ mt: 2, mb: 2 }}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
            >
              {loading ? 'Đang gửi...' : 'Gửi email đặt lại'}
            </Button>
          </Box>
        )}

        {!message && token && (
          <Box component="form" onSubmit={handleReset} noValidate>
            <TextField
              fullWidth label="Mật khẩu mới" type="password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              margin="normal" required helperText="Tối thiểu 8 ký tự" autoFocus
            />
            <TextField
              fullWidth label="Xác nhận mật khẩu" type="password"
              value={confirm} onChange={(e) => setConfirm(e.target.value)}
              margin="normal" required
            />
            <Button
              fullWidth type="submit" variant="contained" size="large"
              disabled={loading} sx={{ mt: 2, mb: 2 }}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
            >
              {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
            </Button>
          </Box>
        )}

        <Box sx={{ textAlign: 'center' }}>
          <Link component={RouterLink} to="/login" variant="body2">
            Quay lại đăng nhập
          </Link>
        </Box>
      </Paper>
    </Box>
  );
};

export default ForgotPasswordPage;
