import { Card, Table, Tag, Typography, Space, Empty, Progress } from 'antd';
import { CalendarOutlined, UserOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useAuthStore } from '@/stores/useAuthStore';
import { allocationService } from '../services/allocationService';
import { StatusTag } from '@/components/StatusTag';
// [FIX] Thêm từ khóa 'type' vào đây
import type { AllocationResponse } from '@/types/allocation.types';

const { Title, Text } = Typography;

export const MyAllocationsPage = () => {
  const { user } = useAuthStore();
  
  // Lấy danh sách allocation hiện tại của User đang đăng nhập
  const { data: allocations, isLoading } = useQuery({
    queryKey: ['my-allocations', user?.employeeId],
    queryFn: () => allocationService.getEmployeeAllocations(user?.employeeId || 0),
    enabled: !!user?.employeeId
  });

  // [FIX] Sử dụng ColumnsType nếu muốn chặt chẽ hơn, hoặc giữ nguyên
  const columns = [
    {
      title: 'Dự án',
      dataIndex: 'projectName',
      key: 'projectName',
      render: (text: string, r: AllocationResponse) => (
        <Space direction="vertical" size={0}>
          <Text strong style={{ fontSize: 16 }}>{text}</Text>
          <Tag color="blue">{r.projectCode}</Tag>
        </Space>
      )
    },
    {
      title: 'Vai trò & PM',
      key: 'role',
      render: (_: any, r: AllocationResponse) => (
        <Space direction="vertical" size={2}>
          <Space><UserOutlined /> <strong>{r.roleInProject}</strong></Space>
          <Text type="secondary" style={{ fontSize: 12 }}>PM: {r.projectManagerName}</Text>
        </Space>
      )
    },
    {
      title: 'Thời gian',
      key: 'period',
      render: (_: any, r: AllocationResponse) => (
        <Space direction="vertical" size={2}>
            <Space>
                <CalendarOutlined /> 
                {dayjs(r.startDate).format('DD/MM/YYYY')} - {dayjs(r.endDate).format('DD/MM/YYYY')}
            </Space>
            {/* Tính số ngày còn lại đơn giản */}
            <Text type="secondary" style={{ fontSize: 12 }}>
                (Còn {dayjs(r.endDate).diff(dayjs(), 'day')} ngày)
            </Text>
        </Space>
      )
    },
    {
      title: 'Effort',
      dataIndex: 'effortPercentage',
      key: 'effort',
      width: 150,
      render: (val: number) => (
        <div style={{ textAlign: 'center' }}>
            <Progress type="dashboard" percent={val} size={40} format={p => `${p}%`} />
        </div>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      align: 'center' as const,
      render: (status: any) => <StatusTag status={status} />
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card bordered={false}>
        <div style={{ marginBottom: 24 }}>
            <Title level={3}>Dự án tham gia</Title>
            <Text type="secondary">Danh sách các dự án bạn được phân bổ nguồn lực (Allocation).</Text>
        </div>

        <Table
            rowKey="id"
            columns={columns}
            dataSource={allocations || []}
            loading={isLoading}
            locale={{ emptyText: <Empty description="Bạn chưa tham gia dự án nào" /> }}
            pagination={false}
        />
      </Card>
    </div>
  );
};