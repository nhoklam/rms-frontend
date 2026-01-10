import { useMemo } from 'react';
import { Card, Col, Row, Statistic, List, Typography, Tag, Skeleton, Space, Button, Empty } from 'antd';
import { 
  UserOutlined, 
  ProjectOutlined, 
  FileTextOutlined, 
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { useAuthStore } from '@/stores/useAuthStore';
import { projectService } from '@/features/projects/services/projectService';
import { resourceService } from '@/features/resources/services/resourceService';
import { timesheetService } from '@/features/timesheets/services/timesheetService';
import { allocationService } from '@/features/allocations/services/allocationService';
import { ProjectStatus } from '@/types/enums';

const { Title, Text } = Typography;

export const DashboardPage = () => {
  const { user, hasRole } = useAuthStore();
  const navigate = useNavigate();

  // Kiểm tra quyền (Một user có thể có nhiều role)
  const isAdmin = hasRole('ROLE_ADMIN');
  const isRM = hasRole('ROLE_RM');
  const isPM = hasRole('ROLE_PM');
  // Mọi user đều là Employee (để xem phần công việc cá nhân)
  const isEmp = !!user?.employeeId; 

  // --- 1. Fetch Dữ liệu (Parallel Queries) ---

  // A. Lấy danh sách Dự án (Chỉ dành cho Admin, RM, PM)
  const { data: projects, isLoading: loadProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: projectService.getProjects,
    enabled: isAdmin || isRM || isPM,
  });

  // B. Lấy danh sách Nhân sự (Chỉ dành cho Admin, RM)
  const { data: resources, isLoading: loadResources } = useQuery({
    queryKey: ['resources-dashboard'],
    queryFn: () => resourceService.searchResources({}),
    enabled: isAdmin || isRM,
  });

  // C. Lấy Timesheet cần duyệt (Chỉ dành cho Admin, PM)
  const { data: pendingTimesheets, isLoading: loadPending } = useQuery({
    queryKey: ['timesheets-approval'],
    queryFn: timesheetService.getPendingApprovals,
    enabled: isAdmin || isPM,
  });

  // D. Lấy Phân bổ công việc CỦA TÔI trong tuần này (Dành cho tất cả User)
  const startOfWeek = dayjs().startOf('week').format('YYYY-MM-DD');
  const endOfWeek = dayjs().endOf('week').format('YYYY-MM-DD');
  
  const { data: myAllocations, isLoading: loadAlloc } = useQuery({
    queryKey: ['my-allocations', user?.employeeId, startOfWeek],
    queryFn: () => allocationService.getEmployeeAllocations(user?.employeeId || 0, startOfWeek, endOfWeek),
    enabled: isEmp,
  });

  // --- 2. Tính toán số liệu (Memoized) ---

  const stats = useMemo(() => {
    return {
      totalResources: resources?.length || 0,
      totalProjects: projects?.length || 0,
      // Đếm dự án đang Active
      activeProjects: projects?.filter(p => p.status === ProjectStatus.ACTIVE).length || 0,
      // Số lượng timesheet đang chờ duyệt
      pendingApprovals: pendingTimesheets?.length || 0,
      // Số dự án mình đang tham gia tuần này
      myActiveProjects: myAllocations?.length || 0,
    };
  }, [resources, projects, pendingTimesheets, myAllocations]);

  // --- 3. Component con hiển thị thẻ thống kê ---

  const renderStatisticCard = (title: string, value: number, icon: React.ReactNode, color: string, loading: boolean, suffix?: string) => (
    <Card bordered={false} hoverable style={{ height: '100%' }}>
      <Skeleton loading={loading} active paragraph={{ rows: 1 }}>
        <Statistic
          title={title}
          value={value}
          suffix={suffix}
          valueStyle={{ color }}
          prefix={icon}
        />
      </Skeleton>
    </Card>
  );

  return (
    <div style={{ padding: 24 }}>
      {/* Header chào mừng */}
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Xin chào, {user?.fullName} 👋</Title>
        <Text type="secondary">Tổng quan tình hình công việc và hệ thống.</Text>
      </div>

      {/* --- PHẦN 1: CÁC THẺ THỐNG KÊ (STATISTICS) --- */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        
        {/* Admin/RM: Thấy tổng quan nhân sự và dự án toàn công ty */}
        {(isAdmin || isRM) && (
          <>
            <Col xs={24} sm={12} md={6}>
              {renderStatisticCard(
                "Tổng nhân sự", 
                stats.totalResources, 
                <UserOutlined />, 
                "#1890ff", 
                loadResources
              )}
            </Col>
            <Col xs={24} sm={12} md={6}>
              {renderStatisticCard(
                "Dự án đang chạy", 
                stats.activeProjects, 
                <ProjectOutlined />, 
                "#52c41a", 
                loadProjects, 
                ` / ${stats.totalProjects}`
              )}
            </Col>
          </>
        )}

        {/* PM/Admin: Thấy số lượng cần duyệt */}
        {(isPM || isAdmin) && (
          <Col xs={24} sm={12} md={6}>
            {renderStatisticCard(
              "Chờ duyệt Timesheet", 
              stats.pendingApprovals, 
              <FileTextOutlined />, 
              "#faad14", 
              loadPending
            )}
          </Col>
        )}

        {/* Mọi User: Thấy công việc cá nhân */}
        <Col xs={24} sm={12} md={6}>
          {renderStatisticCard(
            "Dự án của tôi (Tuần này)", 
            stats.myActiveProjects, 
            <CalendarOutlined />, 
            "#722ed1", 
            loadAlloc
          )}
        </Col>
      </Row>

      {/* --- PHẦN 2: CHI TIẾT & DANH SÁCH --- */}
      <Row gutter={[16, 16]}>
        
        {/* CỘT TRÁI: Nội dung chính theo Role */}
        <Col xs={24} lg={16}>
          
          {/* [PM/Admin] Danh sách Timesheet cần duyệt (Ưu tiên hiển thị nếu có) */}
          {(isPM || isAdmin) && stats.pendingApprovals > 0 && (
            <Card title={<Space><FileTextOutlined /> Timesheet cần duyệt ngay</Space>} style={{ marginBottom: 16 }}>
              <List
                loading={loadPending}
                dataSource={pendingTimesheets?.slice(0, 5)} // Chỉ hiện 5 cái đầu
                renderItem={(item) => (
                  <List.Item
                    actions={[<Link key="review" to="/timesheets">Duyệt ngay</Link>]}
                  >
                    <List.Item.Meta
                      avatar={<ClockCircleOutlined style={{ fontSize: 24, color: '#faad14' }} />}
                      title={item.employeeName}
                      description={
                        <Space>
                          <Tag color="orange">{item.totalHours} giờ</Tag>
                          <Text type="secondary">
                            Tuần: {dayjs(item.periodStart).format('DD/MM')} - {dayjs(item.periodEnd).format('DD/MM')}
                          </Text>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          )}

          {/* [Admin/RM] Danh sách Dự án mới nhất */}
          {(isAdmin || isRM) && (
            <Card title={<Space><ProjectOutlined /> Dự án mới nhất</Space>} style={{ marginBottom: 16 }}>
              <List
                loading={loadProjects}
                dataSource={projects?.slice(0, 5)}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={<Link to="/projects">{item.name}</Link>}
                      description={
                        <Space>
                          <Tag>{item.code}</Tag>
                          <Text type="secondary">{item.clientName || 'N/A'}</Text>
                        </Space>
                      }
                    />
                    <Tag color={item.status === 'ACTIVE' ? 'green' : 'default'}>{item.status}</Tag>
                  </List.Item>
                )}
              />
            </Card>
          )}

          {/* [All Users] Danh sách công việc cá nhân đang tham gia */}
          <Card title={<Space><CheckCircleOutlined /> Công việc đang tham gia (My Allocations)</Space>}>
            {stats.myActiveProjects > 0 ? (
              <List
                loading={loadAlloc}
                dataSource={myAllocations}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={item.projectName}
                      description={
                        <Space>
                          <Text strong>{item.roleInProject}</Text>
                          <Text type="secondary">| Effort: {item.effortPercentage}%</Text>
                          <Text type="secondary">| {dayjs(item.startDate).format('DD/MM')} - {dayjs(item.endDate).format('DD/MM')}</Text>
                        </Space>
                      }
                    />
                    <Button type="primary" size="small" icon={<ArrowRightOutlined />} onClick={() => navigate('/timesheets')}>
                      Chấm công
                    </Button>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="Bạn chưa được phân bổ vào dự án nào trong tuần này." />
            )}
          </Card>
        </Col>

        {/* CỘT PHẢI: Thông báo & Truy cập nhanh */}
        <Col xs={24} lg={8}>
          <Card title="Thông báo hệ thống" style={{ marginBottom: 16 }}>
            <List size="small">
              <List.Item>📢 <strong>Bảo trì hệ thống:</strong> 22h tối Chủ Nhật hàng tuần.</List.Item>
              <List.Item>🕒 <strong>Nhắc nhở:</strong> Vui lòng submit Timesheet trước 17h Thứ 6.</List.Item>
              <List.Item>🎉 <strong>Chào mừng:</strong> Chào đón các thành viên mới gia nhập tháng này!</List.Item>
            </List>
          </Card>

          <Card title="Truy cập nhanh">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button block icon={<UserOutlined />} onClick={() => navigate('/profile')}>Hồ sơ cá nhân</Button>
              <Button block icon={<CalendarOutlined />} onClick={() => navigate('/timesheets')}>Chấm công tuần</Button>
              {(isRM || isAdmin) && (
                <Button block icon={<UserOutlined />} onClick={() => navigate('/resources')}>Tìm kiếm nhân sự</Button>
              )}
              {(isPM || isAdmin) && (
                <Button block icon={<ProjectOutlined />} onClick={() => navigate('/projects')}>Quản lý dự án</Button>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};