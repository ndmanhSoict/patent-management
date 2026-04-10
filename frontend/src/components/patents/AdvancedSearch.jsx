import React, { useEffect, useState } from 'react';
import {
  Box, Grid, TextField, MenuItem, Button, Collapse, Paper, Typography
} from '@mui/material';
import { patentApi } from '../../api/patentApi';

const SORT_OPTIONS = [
  { value: 'year_desc', label: 'Năm (mới nhất)' },
  { value: 'year_asc', label: 'Năm (cũ nhất)' },
  { value: 'title_asc', label: 'Tiêu đề A-Z' },
  { value: 'title_desc', label: 'Tiêu đề Z-A' },
  { value: 'created_desc', label: 'Ngày tạo (mới nhất)' },
];

const CURRENT_YEAR = new Date().getFullYear();

const AdvancedSearch = ({ open, params, onChange, onSearch, onReset }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    patentApi.getCategories()
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {});
  }, []);

  return (
    <Collapse in={open}>
      <Paper variant="outlined" sx={{ p: 3, mt: 1 }}>
        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
          Tìm kiếm nâng cao
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Tác giả"
              value={params.author}
              onChange={(e) => onChange({ author: e.target.value })}
              size="small"
              placeholder="Tên tác giả..."
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              select
              label="Lĩnh vực"
              value={params.category_id}
              onChange={(e) => onChange({ category_id: e.target.value })}
              size="small"
            >
              <MenuItem value="">-- Tất cả lĩnh vực --</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={3} md={2}>
            <TextField
              fullWidth
              label="Năm từ"
              type="number"
              value={params.year_from}
              onChange={(e) => onChange({ year_from: e.target.value })}
              size="small"
              inputProps={{ min: 1900, max: CURRENT_YEAR }}
            />
          </Grid>
          <Grid item xs={6} sm={3} md={2}>
            <TextField
              fullWidth
              label="Năm đến"
              type="number"
              value={params.year_to}
              onChange={(e) => onChange({ year_to: e.target.value })}
              size="small"
              inputProps={{ min: 1900, max: CURRENT_YEAR }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              select
              label="Sắp xếp theo"
              value={params.sort}
              onChange={(e) => onChange({ sort: e.target.value })}
              size="small"
            >
              {SORT_OPTIONS.map((o) => (
                <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={onReset}>
              Đặt lại
            </Button>
            <Button variant="contained" onClick={() => onSearch()}>
              Áp dụng
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Collapse>
  );
};

export default AdvancedSearch;
