import { useEffect } from 'react';
import { Card, Col, Row, Statistic, List, Typography } from 'antd';
import { UserOutlined, ProjectOutlined, FileTextOutlined } from '@ant-design/icons';
import { useProjects } from '@/features/projects/hooks/useProjects';
// Chúng ta tái sử dụng hook search resource để đếm số lượng nhân sự
import { useSearchResources } from '@/features/resources/hooks/useSearchResources';

const { Title } = Typography;

export const DashboardPage = () => {
  // Lấy dữ liệu Dự án
  const { data: projects, isLoading: loadingProjects } = useProjects();
  
  // Lấy dữ liệu Nhân sự (Gọi API search rỗng để lấy tất cả)
  const { data: resources, refetch: fetchResources, isLoading: loadingResources } = useSearchResources({});

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // Tính toán số liệu thống kê
  const totalProjects = projects?.length || 0;
  const activeProjects = projects?.filter(p => p.status === 'ACTIVE').length || 0;
  const totalResources = resources?.length || 0;
  
  // Dữ liệu giả lập cho các phần chưa có API (Timesheet/Allocation)
  const pendingTimesheets = 5; 

  return (
    <div style={{ padding: 24 }}>
      <Title level={2} style={{ marginBottom: 24 }}>Dashboard Overview</Title>
      
      {/* Hàng thống kê số liệu (Statistics Cards) */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Tổng nhân sự"
              value={totalResources}
              loading={loadingResources}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Dự án đang chạy"
              value={activeProjects}
              suffix={`/ ${totalProjects}`}
              loading={loadingProjects}
              prefix={<ProjectOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Timesheet chờ duyệt"
              value={pendingTimesheets}
              prefix={<FileTextOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
      </Row>

      {/* Hàng nội dung chi tiết */}
      <Row gutter={16}>
        <Col span={12}>
          <Card title="Dự án mới nhất" loading={loadingProjects}>
            <List
              dataSource={projects?.slice(0, 5) || []}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<ProjectOutlined />}
                    title={item.name}
                    description={`Client: ${item.clientName || 'N/A'} - Status: ${item.status}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Thông báo hệ thống">
            <List>
                <List.Item>Chào mừng bạn quay trở lại hệ thống RMS.</List.Item>
                <List.Item>Vui lòng cập nhật Timesheet trước thứ 6 hàng tuần.</List.Item>
                <List.Item>Kỳ đánh giá nhân sự sẽ bắt đầu vào tháng tới.</List.Item>
            </List>
          </Card>
        </Col>
      </Row>
    </div>
  );
};