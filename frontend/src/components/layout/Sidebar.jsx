import React from 'react';
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Divider, Typography, Box,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArticleIcon from '@mui/icons-material/Article';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import PeopleIcon from '@mui/icons-material/People';
import CategoryIcon from '@mui/icons-material/Category';
import { useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const NAV_ITEMS = [
  { label: 'Tìm kiếm', icon: <SearchIcon />, path: '/patents', roles: ['admin', 'staff', 'user'] },
  { label: 'Thêm bằng sáng chế', icon: <AddCircleOutlineIcon />, path: '/patents/new', roles: ['admin', 'staff'] },
  { label: 'Danh sách bằng', icon: <ArticleIcon />, path: '/admin/patents', roles: ['admin', 'staff'] },
  { divider: true, roles: ['admin'] },
  { label: 'Quản lý người dùng', icon: <PeopleIcon />, path: '/admin/users', roles: ['admin'] },
  { label: 'Danh mục lĩnh vực', icon: <CategoryIcon />, path: '/admin/categories', roles: ['admin'] },
];

const Sidebar = ({ width, mobileOpen, onClose, variant }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const drawerContent = (
    <>
      <Toolbar>
        <Box>
          <Typography variant="subtitle2" fontWeight={700} color="primary">
            BSC
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Hệ thống quản lý
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List dense>
        {NAV_ITEMS.filter((item) =>
          !item.roles || item.roles.includes(user?.role)
        ).map((item, idx) => {
          if (item.divider) return <Divider key={`d-${idx}`} sx={{ my: 1 }} />;
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                selected={active}
                onClick={() => { navigate(item.path); onClose?.(); }}
                sx={{ borderRadius: 1, mx: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 38, color: active ? 'primary.main' : 'inherit' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 600 : 400 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </>
  );

  return (
    <Box component="nav" sx={{ width: { sm: width }, flexShrink: { sm: 0 } }}>
      {/* Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { width },
        }}
      >
        {drawerContent}
      </Drawer>
      {/* Desktop */}
      <Drawer
        variant={variant ?? 'permanent'}
        open
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { width, boxSizing: 'border-box' },
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
