import { useState } from 'react';
import { Card, Table, Button, Tag, Modal, Form, DatePicker, Select, Input, App, Tabs } from 'antd';
import { PlusOutlined, FileTextOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { timeOffService, type TimeOffRequest, type TimeOffResponse } from '../services/timeOffService';
import { useAuthStore } from '@/stores/useAuthStore';
import { TimeOffApproval } from '../components/TimeOffApproval';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

export const TimeOffPage = () => {
  const { message } = App.useApp();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const canApprove = user?.roles.includes('ROLE_RM') || user?.roles.includes('ROLE_ADMIN');

  const { data: myRequests, isLoading } = useQuery({
    queryKey: ['my-time-off'],
    queryFn: timeOffService.getMyRequests,
  });

  const createMutation = useMutation({
    mutationFn: timeOffService.create,
    onSuccess: () => {
      message.success('Gửi yêu cầu thành công!');
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['my-time-off'] });
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi tạo yêu cầu')
  });

  const cancelMutation = useMutation({
    mutationFn: timeOffService.cancel,
    onSuccess: () => {
      message.success('Đã hủy yêu cầu');
      queryClient.invalidateQueries({ queryKey: ['my-time-off'] });
    }
  });

  const handleSubmit = (values: any) => {
    const payload: TimeOffRequest = {
      type: values.type,
      startDate: values.dateRange[0].format('YYYY-MM-DD'),
      endDate: values.dateRange[1].format('YYYY-MM-DD'),
      reason: values.reason
    };
    createMutation.mutate(payload);
  };

  const columns = [
    {
      title: 'Loại nghỉ', dataIndex: 'type', key: 'type',
      render: (type: string) => <Tag color={type === 'ANNUAL' ? 'blue' : 'orange'}>{type}</Tag>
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
      title: 'Trạng thái', dataIndex: 'status', key: 'status',
      render: (status: string) => {
        let color = 'default';
        if (status === 'APPROVED') color = 'green';
        if (status === 'REJECTED') color = 'red';
        if (status === 'PENDING') color = 'gold';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    { title: 'Người duyệt', dataIndex: 'approverName', key: 'approver', render: (t: string) => t || '-' },
    {
      title: 'Hành động', key: 'action',
      render: (_: any, r: TimeOffResponse) => (
        r.status === 'PENDING' && (
          <Button danger size="small" loading={cancelMutation.isPending} onClick={() => cancelMutation.mutate(r.id)}>
            Hủy
          </Button>
        )
      )
    }
  ];

  const tabItems = [
    {
        key: 'my-history',
        label: <span><FileTextOutlined /> Lịch sử nghỉ phép</span>,
        children: (
            <Card 
                variant="borderless" // [FIX] Đổi bordered={false}
                title="Đơn nghỉ phép của tôi" 
                extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>Tạo đơn nghỉ</Button>}
            >
                <Table 
                    rowKey="id" 
                    columns={columns} 
                    dataSource={myRequests || []} 
                    loading={isLoading}
                    locale={{ emptyText: 'Chưa có lịch sử nghỉ phép nào' }}
                />
            </Card>
        )
    }
  ];

  if (canApprove) {
      tabItems.push({
          key: 'approvals',
          label: <span><CheckSquareOutlined /> Duyệt đơn (Manager)</span>,
          children: <TimeOffApproval />
      });
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 16 }}>Quản lý Nghỉ phép (Time Off)</h2>
      <Tabs defaultActiveKey="my-history" items={tabItems} type="card" />

      <Modal
        title="Đăng ký nghỉ phép"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending}
        destroyOnHidden // [FIX] Đổi destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="type" label="Loại nghỉ phép" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="ANNUAL">Nghỉ phép năm (Annual Leave)</Select.Option>
              <Select.Option value="SICK">Nghỉ ốm (Sick Leave)</Select.Option>
              <Select.Option value="UNPAID">Nghỉ không lương</Select.Option>
              <Select.Option value="OTHER">Khác</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="dateRange" label="Thời gian" rules={[{ required: true }]}>
             <RangePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="reason" label="Lý do" rules={[{ required: true }]}>
            <TextArea rows={3} placeholder="VD: Việc gia đình..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};