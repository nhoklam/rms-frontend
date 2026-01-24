import { Table, Button, Tag, Space, Popconfirm, App, Card } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { timeOffService, type TimeOffResponse } from '../services/timeOffService';

export const TimeOffApproval = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ['time-off-approvals'],
    queryFn: timeOffService.getPendingApprovals,
  });

  const approveMutation = useMutation({
    mutationFn: timeOffService.approve,
    onSuccess: () => {
      message.success('Đã duyệt đơn nghỉ phép');
      queryClient.invalidateQueries({ queryKey: ['time-off-approvals'] });
    },
    onError: () => message.error('Lỗi khi duyệt')
  });

  const rejectMutation = useMutation({
    mutationFn: timeOffService.reject,
    onSuccess: () => {
      message.success('Đã từ chối đơn nghỉ phép');
      queryClient.invalidateQueries({ queryKey: ['time-off-approvals'] });
    },
    onError: () => message.error('Lỗi khi từ chối')
  });

  const columns = [
    { title: 'Nhân viên', dataIndex: 'employeeName', key: 'emp', render: (t: string) => <strong>{t}</strong> },
    { 
      title: 'Loại nghỉ', dataIndex: 'type', key: 'type', 
      render: (t: string) => <Tag color="blue">{t}</Tag>
    },
    {
      title: 'Thời gian', key: 'period',
      render: (_: any, r: TimeOffResponse) => (
        <span>
          {dayjs(r.startDate).format('DD/MM/YYYY')} - {dayjs(r.endDate).format('DD/MM/YYYY')} 
          <span style={{color: '#888', marginLeft: 8}}>({r.daysCount} ngày)</span>
        </span>
      )
    },
    { title: 'Lý do', dataIndex: 'reason', key: 'reason' },
    {
      title: 'Hành động', key: 'action',
      render: (_: any, r: TimeOffResponse) => (
        <Space>
          <Popconfirm title="Duyệt đơn này?" onConfirm={() => approveMutation.mutate(r.id)}>
            <Button type="primary" size="small" icon={<CheckOutlined />} loading={approveMutation.isPending}>Duyệt</Button>
          </Popconfirm>
          <Popconfirm title="Từ chối đơn này?" onConfirm={() => rejectMutation.mutate(r.id)} okType="danger">
            <Button danger size="small" icon={<CloseOutlined />} loading={rejectMutation.isPending}>Từ chối</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <Card bordered={false} title="Danh sách chờ duyệt">
        <Table 
            rowKey="id" 
            columns={columns} 
            dataSource={requests || []} 
            loading={isLoading}
            locale={{ emptyText: 'Không có đơn nào cần duyệt' }}
        />
    </Card>
  );
};