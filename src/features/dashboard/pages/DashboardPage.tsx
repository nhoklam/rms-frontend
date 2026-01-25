import { Row, Col, Card, Statistic, Progress, Typography, Button, Table } from 'antd';
import { 
  ProjectOutlined, ClockCircleOutlined, ThunderboltOutlined
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboardService';
import { attendanceService } from '../services/attendanceService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { AttendanceWidget } from '../components/AttendanceWidget';
import { ResourceHealthDashboard } from '../components/ResourceHealthDashboard'; // [MỚI] Import component admin
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  // Kiểm tra quyền Admin, Resource Manager hoặc Project Manager
  const isManager = user?.roles.some(r => ['ROLE_ADMIN', 'ROLE_RM', 'ROLE_PM'].includes(r));

  // --- LOGIC CHO DASHBOARD CÁ NHÂN ---
  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getMyStats,
  });

  const { data: history } = useQuery({
    queryKey: ['attendance-history'],
    queryFn: attendanceService.getHistory,
  });

  const utilization = stats?.utilization || 0;
  const utilizationColor = utilization > 100 ? '#ff4d4f' : utilization >= 80 ? '#52c41a' : '#1890ff';

  const historyColumns = [
    { 
        title: 'Ngày', dataIndex: 'logDate', key: 'date', 
        render: (d: string) => dayjs(d).format('DD/MM/YYYY') 
    },
    { 
        title: 'Giờ vào', dataIndex: 'checkInTime', key: 'in', 
        render: (t: string) => t ? dayjs(t).format('HH:mm') : '-' 
    },
    { 
        title: 'Giờ ra', dataIndex: 'checkOutTime', key: 'out', 
        render: (t: string) => t ? dayjs(t).format('HH:mm') : '-' 
    },
    { 
        title: 'Trạng thái', dataIndex: 'status', key: 'status'
    }
  ];

  return (
    <div style={{ padding: 24 }}> {/* [FIX] Tăng padding để dashboard thoáng hơn */}
      <div style={{ marginBottom: 24 }}>
        <Title level={3}>Xin chào, {user?.fullName} 👋</Title>
        <Text type="secondary">Chào mừng quay trở lại hệ thống RMS.</Text>
      </div>

      {/* --- PHẦN 1: DASHBOARD QUẢN LÝ (Chỉ hiện nếu có quyền) --- */}
      {isManager && (
        <div style={{ marginBottom: 32 }}>
          <ResourceHealthDashboard />
          <div style={{ margin: '32px 0', borderTop: '1px dashed #d9d9d9' }} />
        </div>
      )}

      {/* --- PHẦN 2: DASHBOARD CÁ NHÂN (Luôn hiển thị) --- */}
      <Title level={4} style={{ marginBottom: 16 }}>Tổng quan công việc của tôi</Title>

      <Row gutter={[24, 24]}>
        {/* Widget Chấm công */}
        <Col xs={24} sm={12} lg={6}>
           <AttendanceWidget />
        </Col>

        {/* Card Hiệu suất (Utilization) */}
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic 
              title="Hiệu suất (Utilization)" 
              value={utilization} 
              suffix="%" 
              valueStyle={{ color: utilizationColor }} // Dùng valueStyle thay vì styles.content cho antd bản cũ/mới đều chạy
              prefix={<ThunderboltOutlined />}
            />
            <div style={{ marginTop: 8 }}>
                <Progress percent={utilization} showInfo={false} strokeColor={utilizationColor} size="small" />
            </div>
          </Card>
        </Col>

        {/* Card Dự án tham gia */}
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic 
              title="Dự án tham gia" 
              value={stats?.activeProjects || 0} 
              prefix={<ProjectOutlined />} 
            />
            <Button type="link" size="small" onClick={() => navigate('/my-allocations')} style={{ paddingLeft: 0, marginTop: 8 }}>
                Xem chi tiết
            </Button>
          </Card>
        </Col>

        {/* Card Giờ làm việc */}
        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic 
              title="Giờ làm tuần này" 
              value={stats?.hoursLoggedThisWeek || 0} 
              suffix="/ 40h"
              prefix={<ClockCircleOutlined />} 
            />
            { (stats?.hoursLoggedThisWeek || 0) < 40 ? 
                <Text type="warning" style={{fontSize: 12}}>⚠️ Chưa đủ chỉ tiêu tuần</Text> :
                <Text type="success" style={{fontSize: 12}}>✅ Đã hoàn thành chỉ tiêu</Text>
            }
          </Card>
        </Col>
      </Row>

      {/* Bảng lịch sử chấm công */}
      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
            <Card title="Lịch sử chấm công gần đây" variant="borderless" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <Table 
                    dataSource={history || []} 
                    columns={historyColumns} 
                    rowKey="id"
                    pagination={{ pageSize: 5 }} 
                />
            </Card>
        </Col>
      </Row>
    </div>
  );
};