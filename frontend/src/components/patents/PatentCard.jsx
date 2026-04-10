import React from 'react';
import {
  Card, CardContent, CardMedia, CardActions, Typography, Chip,
  Button, Box, Tooltip,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import { useNavigate } from 'react-router-dom';

const PatentCard = ({ patent }) => {
  const navigate = useNavigate();
  const firstImage = patent.images?.[0];

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow 0.2s',
        '&:hover': { boxShadow: 6 },
      }}
    >
      {firstImage ? (
        <CardMedia
          component="img"
          height="160"
          image={`/uploads/${firstImage.filename}`}
          alt={patent.title}
          sx={{ objectFit: 'cover' }}
        />
      ) : (
        <Box
          sx={{
            height: 160,
            bgcolor: 'grey.100',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography color="text.disabled" variant="body2">Không có ảnh</Typography>
        </Box>
      )}
      <CardContent sx={{ flexGrow: 1 }}>
        <Tooltip title={patent.title}>
          <Typography
            variant="subtitle1"
            fontWeight={600}
            sx={{
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {patent.title}
          </Typography>
        </Tooltip>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
          Mã: <strong>{patent.code}</strong>
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
          <CalendarTodayIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography variant="caption" color="text.secondary">{patent.year}</Typography>
          {patent.category?.name && (
            <Chip label={patent.category.name} size="small" sx={{ ml: 'auto' }} />
          )}
        </Box>
        {patent.authors?.length > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PersonIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" noWrap>
              {patent.authors.map((a) => a.name).join(', ')}
            </Typography>
          </Box>
        )}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          size="small"
          variant="outlined"
          onClick={() => navigate(`/patents/${patent.id}`)}
        >
          Xem chi tiết
        </Button>
      </CardActions>
    </Card>
  );
};

export default PatentCard;
