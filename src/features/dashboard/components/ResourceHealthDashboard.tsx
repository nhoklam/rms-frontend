import { useQuery } from '@tanstack/react-query';
import { Card, Row, Col, Statistic, Progress, Typography, Button, Empty, Skeleton, Tag } from 'antd';
import { 
  TeamOutlined, 
  RocketOutlined, 
  CoffeeOutlined, 
  ArrowRightOutlined,
  RiseOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { 
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { dashboardService } from '../services/dashboardService';

const { Title, Text } = Typography;

// Màu sắc chủ đạo cho biểu đồ
const COLORS = {
  active: '#52c41a', // Xanh lá (Active)
  bench: '#ff4d4f',  // Đỏ (Bench)
  bar: '#1890ff'     // Xanh dương (Skill)
};

export const ResourceHealthDashboard = () => {
  const navigate = useNavigate();

  // 1. Fetch dữ liệu từ API
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-resource-health'],
    queryFn: dashboardService.getResourceHealth,
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 10 }} />;
  if (!stats) return <Empty description="Không có dữ liệu thống kê" />;

  // 2. Chuyển đổi dữ liệu cho Biểu đồ Tròn (Active vs Bench)
  const allocationData = [
    { name: 'Đang tham gia dự án', value: stats.activeCount },
    { name: 'Đang chờ việc (Bench)', value: stats.benchCount },
  ];

  // 3. Chuyển đổi dữ liệu cho Biểu đồ Cột (Skill)
  // Backend trả về Map {"Java": 10}, cần chuyển thành Array [{name: "Java", value: 10}]
  const skillData = Object.entries(stats.skillDistribution).map(([key, value]) => ({
    name: key,
    value: value,
  }));

  // Hàm điều hướng khi bấm vào Bench
  const handleBenchClick = () => {
    // Chuyển sang trang Resource Search với filter minCapacity = 100%
    navigate('/resources?minCapacity=100');
  };

  return (
    <div style={{ marginTop: 24 }}>
      <Title level={4} style={{ marginBottom: 16 }}>
        <RiseOutlined /> Sức khỏe nguồn lực (Resource Health)
      </Title>

      {/* --- PHẦN 1: KPI CARDS --- */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {/* Card 1: Tổng nhân viên */}
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic 
              title={<Text type="secondary">Tổng nhân sự (Official)</Text>}
              value={stats.totalEmployees}
              prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
              suffix="người"
            />
            <div style={{ marginTop: 12 }}>
              <Tag color="blue">Toàn bộ hệ thống</Tag>
            </div>
          </Card>
        </Col>

        {/* Card 2: Hiệu suất sử dụng (Avg Utilization) */}
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <Statistic 
              title={<Text type="secondary">Hiệu suất sử dụng trung bình</Text>}
              value={stats.avgUtilization}
              precision={1}
              suffix="%"
              prefix={<RocketOutlined style={{ color: stats.avgUtilization > 80 ? '#52c41a' : '#faad14' }} />}
            />
            <div style={{ marginTop: 8 }}>
              <Progress 
                percent={stats.avgUtilization} 
                showInfo={false} 
                strokeColor={stats.avgUtilization > 80 ? '#52c41a' : '#faad14'} 
                size="small"
              />
            </div>
          </Card>
        </Col>

        {/* Card 3: Bench (Quan trọng - Clickable) */}
        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            style={{ 
              height: '100%', 
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              border: '1px solid #fff1f0',
              background: '#fff2f0' // Nền đỏ nhạt cảnh báo
            }}
            hoverable
            onClick={handleBenchClick} // Click để xem danh sách
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic 
                title={<Text type="danger" strong>Nhân sự đang rảnh (Bench)</Text>}
                value={stats.benchCount}
                valueStyle={{ color: '#cf1322' }}
                prefix={<CoffeeOutlined />}
              />
              <Button type="primary" danger shape="circle" icon={<ArrowRightOutlined />} />
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>Bấm để phân bổ ngay</Text>
          </Card>
        </Col>
      </Row>

      {/* --- PHẦN 2: BIỂU ĐỒ --- */}
      <Row gutter={[16, 16]}>
        
        {/* Biểu đồ 1: Tỷ lệ phân bổ (Active vs Bench) */}
        <Col xs={24} lg={10}>
          <Card title="Tỷ lệ phân bổ nhân sự" bordered={false} style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60} // Tạo biểu đồ Donut
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell key="active" fill={COLORS.active} />
                    <Cell key="bench" fill={COLORS.bench} />
                  </Pie>
                  {/* [FIX] Sửa lỗi TypeScript tại đây: đổi value: number thành value: any */}
                  <Tooltip formatter={(value: any) => [`${value} người`, 'Số lượng']} />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ textAlign: 'center', marginTop: -20 }}>
                <Text type="secondary">Tổng quan trạng thái làm việc</Text>
            </div>
          </Card>
        </Col>

        {/* Biểu đồ 2: Top Kỹ năng (Bar Chart) */}
        <Col xs={24} lg={14}>
          <Card title="Phân bổ theo Kỹ năng (Top 10)" bordered={false} style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={skillData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100} 
                    tick={{ fontSize: 12 }} 
                  />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="value" fill={COLORS.bar} barSize={20} radius={[0, 4, 4, 0]}>
                    {/* Label hiển thị số lượng ngay cuối cột */}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};