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
  FileTextOutlined,
  DollarOutlined // Import icon tiền tệ
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useQueryClient } from '@tanstack/react-query'; // Import để xử lý Cache
import { NotificationBell } from '@/components/NotificationBell'; // Import Chuông thông báo

const { Header, Sider, Content } = Layout;

// Định nghĩa kiểu ItemType từ MenuProps để code gọn hơn
type MenuItem = Required<MenuProps>['items'][number];

export const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Lấy state và hàm từ Store
  const { user, clearAuth } = useAuthStore();
  const queryClient = useQueryClient(); // Hook thao tác Cache

  const handleLogout = () => {
    // 1. Xóa thông tin auth (token, user info) trong LocalStorage/State
    clearAuth();
    
    // 2. [QUAN TRỌNG] Xóa sạch toàn bộ Cache dữ liệu cũ của React Query
    // Giúp user tiếp theo đăng nhập không nhìn thấy dữ liệu của user trước
    queryClient.removeQueries();
    queryClient.clear();

    // 3. Chuyển hướng về trang Login
    navigate('/login');
  };

  // --- Cấu hình Menu chính ---
  
  // 1. Định nghĩa các item cơ bản
  const baseItems: MenuItem[] = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    // --- MENU CHO EMPLOYEE ---
    {
      key: '/my-allocations',
      icon: <ProjectOutlined />,
      label: 'Dự án tham gia',
    },
    // -------------------------
    {
      key: '/resources',
      icon: <TeamOutlined />,
      label: 'Resources',
    },
    // Chỉ hiện Menu "Quản lý Allocations" nếu user có role RM hoặc ADMIN
    ...(user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN') ? [{
      key: '/allocations',
      icon: <CalendarOutlined />,
      label: 'Quản lý Allocations',
    }] : []),
    {
      key: '/timesheets',
      icon: <CalendarOutlined />,
      label: 'Timesheets',
    },
    // --- MENU NGHỈ PHÉP ---
    {
      key: '/time-off',
      icon: <FileTextOutlined />, 
      label: 'Nghỉ phép',
    },
    // --- MENU LƯƠNG ---
    {
      key: '/payroll',
      icon: <DollarOutlined />,
      label: 'Lương & Phúc lợi',
    },
    // ----------------------------
    {
      key: '/projects',
      icon: <DatabaseOutlined />,
      label: 'Quản lý Dự án',
    },
  ];

  // 2. Định nghĩa item Admin riêng biệt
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
  const menuItems: MenuItem[] = [...baseItems, ...adminItems] as MenuItem[];

  // --- Cấu hình User Menu (Góc trên phải) ---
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
             // Chuyển trang nếu không phải là group title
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

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* [MỚI] Thêm chuông thông báo vào đây */}
            <NotificationBell />

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
                <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 500 }}>{user?.fullName}</span>
                <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
                </div>
            </Dropdown>
          </div>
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