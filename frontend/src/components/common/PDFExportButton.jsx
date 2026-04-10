import React, { useState } from 'react';
import { Button, CircularProgress, Tooltip } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { patentApi } from '../../api/patentApi';

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const PDFExportButton = ({ patentId, searchParams, label, variant = 'outlined', size = 'medium' }) => {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      let res;
      if (patentId) {
        res = await patentApi.exportDetailPDF(patentId);
        downloadBlob(res.data, `bang-sang-che-${patentId}.pdf`);
      } else {
        res = await patentApi.exportListPDF(searchParams);
        downloadBlob(res.data, 'danh-sach-bang-sang-che.pdf');
      }
    } catch (err) {
      console.error('PDF export error:', err);
      alert('Xuất PDF thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Tooltip title={patentId ? 'Xuất PDF chi tiết' : 'Xuất PDF danh sách'}>
      <span>
        <Button
          variant={variant}
          size={size}
          color="error"
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <PictureAsPdfIcon />}
          onClick={handleExport}
          disabled={loading}
        >
          {label ?? (loading ? 'Đang xuất...' : 'Xuất PDF')}
        </Button>
      </span>
    </Tooltip>
  );
};

export default PDFExportButton;
