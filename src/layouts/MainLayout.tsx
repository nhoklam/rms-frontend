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
  DollarOutlined 
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useQueryClient } from '@tanstack/react-query'; 
import { NotificationBell } from '@/components/NotificationBell'; 
import { ChatWidget } from '@/components/ChatWidget'; 

const { Header, Sider, Content } = Layout;

type MenuItem = Required<MenuProps>['items'][number];

export const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { user, clearAuth } = useAuthStore();
  const queryClient = useQueryClient(); 

  // [LOGIC MỚI] Kiểm tra xem user có quyền dùng Chatbot không
  // Chỉ hiện nếu user là: ADMIN, RM hoặc PM
  const canAccessChatbot = user?.roles.some(r => 
    ['ROLE_ADMIN', 'ROLE_RM', 'ROLE_PM'].includes(r)
  );

  const handleLogout = () => {
    clearAuth();
    queryClient.removeQueries();
    queryClient.clear();
    navigate('/login');
  };

  // --- Menu Config ---
  const baseItems: MenuItem[] = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Tổng quan',
    },
    {
      key: '/my-allocations',
      icon: <ProjectOutlined />,
      label: 'Dự án tham gia',
    },
    {
      key: '/resources',
      icon: <TeamOutlined />,
      label: 'Quản lý Nhân sự',
    },
    ...(user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN') ? [{
      key: '/allocations',
      icon: <CalendarOutlined />,
      label: 'Quản lý Phân bổ',
    }] : []),
    {
      key: '/timesheets',
      icon: <CalendarOutlined />,
      label: 'Chấm công',
    },
    {
      key: '/time-off',
      icon: <FileTextOutlined />, 
      label: 'Nghỉ phép',
    },
    {
      key: '/payroll',
      icon: <DollarOutlined />,
      label: 'Lương & Phúc lợi',
    },
    {
      key: '/projects',
      icon: <DatabaseOutlined />,
      label: 'Quản lý Dự án',
    },
  ];

  const adminItems: MenuItem[] = user?.roles.includes('ROLE_ADMIN') ? [
    { type: 'divider' },
    {
      key: 'admin-group',
      label: 'Quản trị hệ thống',
      type: 'group',
      children: [
        { key: '/admin/users', icon: <TeamOutlined />, label: 'Quản lý Người dùng' },
        { key: '/admin/audit-logs', icon: <SafetyCertificateOutlined />, label: 'Nhật ký hệ thống' },
        { key: '/admin/master-data', icon: <DatabaseOutlined />, label: 'Dữ liệu danh mục' }
      ]
    }
  ] : [];

  const menuItems: MenuItem[] = [...baseItems, ...adminItems] as MenuItem[];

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

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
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

        {/* [MỚI] Chỉ render ChatWidget nếu có quyền */}
        {canAccessChatbot && <ChatWidget />}
        
      </Layout>
    </Layout>
  );
};  