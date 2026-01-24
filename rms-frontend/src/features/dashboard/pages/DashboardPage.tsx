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
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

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
    <div style={{ padding: 0 }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3}>Xin chào, {user?.fullName} 👋</Title>
        <Text type="secondary">Chào mừng quay trở lại hệ thống.</Text>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
           <AttendanceWidget />
        </Col>

        <Col xs={24} sm={12} lg={6}>
          {/* [FIX] Thay bordered={false} bằng variant="borderless" */}
          <Card variant="borderless" style={{ height: '100%' }}>
            <Statistic 
              title="Hiệu suất (Utilization)" 
              value={utilization} 
              suffix="%" 
              // [FIX] Thay valueStyle bằng styles.content
              styles={{ content: { color: utilizationColor } }}
              prefix={<ThunderboltOutlined />}
            />
            <Progress percent={utilization} showInfo={false} strokeColor={utilizationColor} size="small" />
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" style={{ height: '100%' }}>
            <Statistic 
              title="Dự án tham gia" 
              value={stats?.activeProjects || 0} 
              prefix={<ProjectOutlined />} 
            />
            <Button type="link" size="small" onClick={() => navigate('/my-allocations')}>Chi tiết</Button>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card variant="borderless" style={{ height: '100%' }}>
            <Statistic 
              title="Giờ làm tuần này" 
              value={stats?.hoursLoggedThisWeek || 0} 
              suffix="/ 40h"
              prefix={<ClockCircleOutlined />} 
            />
            { (stats?.hoursLoggedThisWeek || 0) < 40 && <Text type="warning" style={{fontSize: 12}}>Chưa đủ chỉ tiêu</Text> }
          </Card>
        </Col>
      </Row>

      <Row style={{ marginTop: 24 }}>
        <Col span={24}>
            <Card title="Lịch sử chấm công gần đây" variant="borderless">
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