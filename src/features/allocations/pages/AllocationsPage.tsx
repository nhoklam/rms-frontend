import { useState } from 'react';
import { Card, Table, Tag, Button, Form, Select, Space, Popconfirm, App, Tooltip } from 'antd';
// [FIX] Đã xóa PlusOutlined vì không dùng đến
import { SearchOutlined, StopOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// [FIX] Import AllocationSearchParams từ service (giờ đã có export)
import { allocationService, type AllocationSearchParams } from '../services/allocationService';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { StatusTag } from '@/components/StatusTag'; 
import { formatDate } from '@/utils/formatDate';
import type { AllocationResponse } from '@/types/allocation.types';
import { AllocationStatus } from '@/types/enums';

export const AllocationsPage = () => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState<AllocationSearchParams>({});

  const { data: projects } = useProjects();

  const { data: allocations, isLoading } = useQuery({
    queryKey: ['allocations', filters],
    queryFn: () => allocationService.searchAllocations(filters),
  });

  const { mutate: terminate, isPending: isTerminating } = useMutation({
    mutationFn: allocationService.terminateAllocation,
    onSuccess: () => {
      message.success('Đã kết thúc phân bổ (Terminated)');
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      queryClient.invalidateQueries({ queryKey: ['resources-search'] }); 
    },
    onError: () => message.error('Lỗi khi kết thúc phân bổ')
  });

  const handleSearch = (values: any) => {
    setFilters(values);
  };

  const columns = [
    {
        title: 'Dự án',
        dataIndex: 'projectName',
        key: 'project',
        render: (text: string, r: AllocationResponse) => (
            <div>
                <strong>{r.projectCode}</strong>
                <br/>{text}
            </div>
        )
    },
    {
        title: 'Nhân viên',
        dataIndex: 'employeeName',
        key: 'employee',
        render: (text: string, r: AllocationResponse) => (
            <div>
                <strong>{text}</strong>
                {/* [FIX] Giờ employeeCode đã tồn tại trong type, không còn báo lỗi đỏ */}
                <div style={{fontSize: 12, color: '#888'}}>{r.employeeCode}</div>
            </div>
        )
    },
    { title: 'Vai trò', dataIndex: 'roleInProject', key: 'role' },
    { 
        title: 'Effort', 
        dataIndex: 'effortPercentage', 
        key: 'effort',
        render: (val: number) => <Tag color="blue">{val}%</Tag>
    },
    { 
        title: 'Thời gian', 
        key: 'period',
        render: (_: any, r: AllocationResponse) => (
            <span>{formatDate.toDisplay(r.startDate)} - {formatDate.toDisplay(r.endDate)}</span>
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
            r.status === AllocationStatus.ACTIVE && (
                <Popconfirm
                    title="Kết thúc phân bổ này?"
                    description="Nhân viên sẽ được giải phóng (Available) từ ngày mai."
                    onConfirm={() => terminate(r.id)}
                    okText="Đồng ý"
                    cancelText="Hủy"
                >
                    <Tooltip title="Kết thúc sớm (Terminate)">
                        <Button type="text" danger icon={<StopOutlined />} loading={isTerminating} />
                    </Tooltip>
                </Popconfirm>
            )
        )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="Quản lý Phân bổ Nguồn lực (Allocations)">
        <Form form={form} layout="inline" onFinish={handleSearch} style={{ marginBottom: 24 }}>
            <Form.Item name="projectId" style={{ width: 200 }}>
                <Select 
                    placeholder="Chọn Dự án" 
                    allowClear 
                    showSearch
                    optionFilterProp="label"
                    options={projects?.map(p => ({ label: p.name, value: p.id }))}
                />
            </Form.Item>
            <Form.Item name="status" style={{ width: 150 }}>
                <Select placeholder="Trạng thái" allowClear>
                    <Select.Option value="ACTIVE">Active</Select.Option>
                    <Select.Option value="COMPLETED">Completed</Select.Option>
                    <Select.Option value="TERMINATED">Terminated</Select.Option>
                </Select>
            </Form.Item>
            <Form.Item>
                <Space>
                    <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>Tìm kiếm</Button>
                    <Button icon={<ReloadOutlined />} onClick={() => { form.resetFields(); setFilters({}); }}>Xóa lọc</Button>
                </Space>
            </Form.Item>
        </Form>

        <Table
            rowKey="id"
            columns={columns}
            dataSource={allocations || []}
            loading={isLoading}
            pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};