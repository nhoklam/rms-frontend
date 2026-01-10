import { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button, theme, type MenuProps } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  TeamOutlined,
  CalendarOutlined,
  ProjectOutlined,
  LogoutOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';

const { Header, Sider, Content } = Layout;

// Định nghĩa kiểu ItemType từ MenuProps để code gọn hơn
type MenuItem = Required<MenuProps>['items'][number];

export const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearAuth } = useAuthStore();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  // --- Cấu hình Menu chính ---
  
  // 1. Định nghĩa các item cơ bản (SỬA ĐỔI: Check quyền hiển thị Allocations)
  const baseItems: MenuItem[] = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/resources',
      icon: <TeamOutlined />,
      label: 'Resources',
    },
    // [FIX] Chỉ hiện Allocations nếu user có role RM hoặc ADMIN
    ...(user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN') ? [{
      key: '/allocations',
      icon: <CalendarOutlined />,
      label: 'Allocations',
    }] : []),
    {
      key: '/timesheets',
      icon: <CalendarOutlined />,
      label: 'Timesheets',
    },
    {
      key: '/projects',
      icon: <ProjectOutlined />,
      label: 'Projects',
    },
  ];

  // 2. Định nghĩa item Admin riêng biệt để tránh lỗi readonly
  const adminItems: MenuItem[] = user?.roles.includes('ROLE_ADMIN') ? [
    {
      type: 'divider',
    },
    {
      key: 'admin-group',
      label: 'Administration',
      type: 'group',
      children: [
        {
          key: '/admin/users',
          icon: <TeamOutlined />,
          label: 'User Management',
        },
        {
          key: '/admin/audit-logs',
          icon: <SafetyCertificateOutlined />,
          label: 'Audit Logs',
        },
        {
          key: '/admin/master-data',
          icon: <DatabaseOutlined />,
          label: 'Master Data',
        }
      ]
    }
  ] : [];

  // 3. Gộp mảng lại
  // Dùng filter(Boolean) để loại bỏ các giá trị false/undefined nếu có
  const menuItems: MenuItem[] = [...baseItems, ...adminItems] as MenuItem[];

  // --- Cấu hình User Menu ---
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Hồ sơ cá nhân',
      onClick: () => navigate('/profile'),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 20,
          fontWeight: 'bold',
          whiteSpace: 'nowrap',
          overflow: 'hidden'
        }}>
          {collapsed ? 'RMS' : 'Resource MS'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => {
             if (key && !key.startsWith('admin-group')) navigate(key)
          }}
        />
      </Sider>

      <Layout>
        <Header style={{ 
          padding: 0, 
          background: colorBgContainer,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingRight: 24
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 500 }}>{user?.fullName}</span>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
            </div>
          </Dropdown>
        </Header>

        <Content style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};