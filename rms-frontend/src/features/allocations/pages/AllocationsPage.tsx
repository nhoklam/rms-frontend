import { useState } from 'react';
import { Card, Table, Tag, Button, Space, Typography, Popconfirm, Form, Select, App } from 'antd'; // [FIX] Space ở đây vẫn đúng trong AntD 5
import { EditOutlined, StopOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { allocationService, type AllocationSearchParams } from '../services/allocationService';
import { projectService } from '@/features/projects/services/projectService';

import { StatusTag } from '@/components/StatusTag';
import type { AllocationResponse } from '@/types/allocation.types';
import { UpdateAllocationModal } from '../components/UpdateAllocationModal';

const { Title } = Typography;

export const AllocationsPage = () => {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  
  const [filters, setFilters] = useState<AllocationSearchParams>({});
  const [selectedAlloc, setSelectedAlloc] = useState<AllocationResponse | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const { data: allocations, isLoading, refetch } = useQuery({
    queryKey: ['allocations-manage', filters],
    queryFn: () => allocationService.searchAllocations(filters),
  });

  const { data: projects } = useQuery({
    queryKey: ['projects-list'],
    queryFn: projectService.getAll,
    staleTime: 10 * 60 * 1000,
  });

  const terminateMutation = useMutation({
    mutationFn: allocationService.terminateAllocation,
    onSuccess: () => {
      message.success('Đã kết thúc phân bổ (Terminated)');
      refetch();
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi khi terminate')
  });

  const handleSearch = (values: any) => {
    setFilters({
      projectId: values.projectId,
      status: values.status
    });
  };

  const columns = [
    {
      title: 'Dự án',
      dataIndex: 'projectName',
      key: 'project',
      render: (text: string, r: AllocationResponse) => (
        // [FIX] Nếu lỗi Space direction, dùng div hoặc Flex
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 500 }}>{text}</span>
          <Tag>{r.projectCode}</Tag>
        </div>
      )
    },
    {
      title: 'Nhân viên',
      dataIndex: 'employeeName',
      key: 'employee',
      render: (text: string, r: AllocationResponse) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span>{text}</span>
          <span style={{ fontSize: 12, color: '#888' }}>{r.employeeCode}</span>
        </div>
      )
    },
    {
      title: 'Role & Effort',
      key: 'role',
      render: (_: any, r: AllocationResponse) => (
        <div>
          <div>{r.roleInProject}</div>
          <Tag color="blue">{r.effortPercentage}%</Tag>
          {r.isShadow && <Tag color="purple">Shadow</Tag>}
        </div>
      )
    },
    {
      title: 'Thời gian',
      key: 'date',
      render: (_: any, r: AllocationResponse) => (
        <div style={{ fontSize: 13 }}>
          <div>{dayjs(r.startDate).format('DD/MM/YYYY')}</div>
          <div style={{ textAlign: 'center' }}>↓</div>
          <div>{dayjs(r.endDate).format('DD/MM/YYYY')}</div>
        </div>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: any) => <StatusTag status={status} />
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, r: AllocationResponse) => (
        <Space>
          <Button 
            size="small" 
            icon={<EditOutlined />} 
            disabled={r.status !== 'ACTIVE'}
            onClick={() => {
                setSelectedAlloc(r);
                setIsUpdateModalOpen(true);
            }}
          />
          <Popconfirm 
            title="Kết thúc phân bổ này?"
            description="Hành động này sẽ set End Date = Hôm nay và chuyển trạng thái sang TERMINATED."
            onConfirm={() => terminateMutation.mutate(r.id)}
            okText="Đồng ý"
            cancelText="Hủy"
            disabled={r.status !== 'ACTIVE'}
          >
            <Button 
                size="small" 
                danger 
                icon={<StopOutlined />} 
                disabled={r.status !== 'ACTIVE'} 
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card variant="borderless" style={{ marginBottom: 24 }}> {/* [FIX] variant */}
        <Title level={4} style={{ marginBottom: 24 }}>Quản lý Phân bổ (Allocations)</Title>
        <Form form={form} layout="inline" onFinish={handleSearch}>
          <Form.Item name="projectId" label="Dự án" style={{ minWidth: 200 }}>
            <Select placeholder="Tất cả dự án" allowClear showSearch optionFilterProp="children">
                {projects?.map(p => <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Trạng thái" style={{ minWidth: 150 }}>
            <Select placeholder="Tất cả" allowClear>
                <Select.Option value="ACTIVE">ACTIVE</Select.Option>
                <Select.Option value="COMPLETED">COMPLETED</Select.Option>
                <Select.Option value="TERMINATED">TERMINATED</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>Lọc</Button>
          </Form.Item>
          <Form.Item>
            <Button icon={<ReloadOutlined />} onClick={() => refetch()}>Làm mới</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card variant="borderless" styles={{ body: { padding: 0 } }}> {/* [FIX] bodyStyle -> styles.body */}
        <Table 
            rowKey="id"
            columns={columns}
            dataSource={allocations || []}
            loading={isLoading}
            pagination={{ pageSize: 10 }}
        />
      </Card>

      <UpdateAllocationModal 
        open={isUpdateModalOpen}
        allocation={selectedAlloc}
        onClose={() => setIsUpdateModalOpen(false)}
        onSuccess={() => refetch()}
      />
    </div>
  );
};