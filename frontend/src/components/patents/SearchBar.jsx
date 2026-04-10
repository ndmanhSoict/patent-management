import React, { useState } from 'react';
import { Box, TextField, Button, IconButton, Tooltip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TuneIcon from '@mui/icons-material/Tune';
import ClearIcon from '@mui/icons-material/Clear';

const SearchBar = ({ onSearch, onToggleAdvanced, showAdvanced, initialValue = '' }) => {
  const [query, setQuery] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query.trim());
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', gap: 1, alignItems: 'center', width: '100%' }}
    >
      <TextField
        fullWidth
        size="medium"
        placeholder="Tìm kiếm theo tiêu đề, mã số, tác giả..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        InputProps={{
          startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          endAdornment: query ? (
            <IconButton size="small" onClick={handleClear}>
              <ClearIcon fontSize="small" />
            </IconButton>
          ) : null,
        }}
      />
      <Button type="submit" variant="contained" size="large" sx={{ px: 4, whiteSpace: 'nowrap' }}>
        Tìm kiếm
      </Button>
      <Tooltip title={showAdvanced ? 'Ẩn tìm kiếm nâng cao' : 'Tìm kiếm nâng cao'}>
        <IconButton
          onClick={onToggleAdvanced}
          color={showAdvanced ? 'primary' : 'default'}
          sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}
        >
          <TuneIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default SearchBar;
