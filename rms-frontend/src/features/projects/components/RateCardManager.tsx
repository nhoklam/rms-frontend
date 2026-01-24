import { useState } from 'react';
import { Modal, Table, Button, Form, Select, InputNumber, DatePicker, App, Tag, Space, Popconfirm, Tooltip } from 'antd';
import { PlusOutlined, DollarOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { rateCardService } from '../services/rateCardService';
import { masterDataService } from '@/features/admin/services/masterDataService';
import { formatDate } from '@/utils/formatDate';
import { formatCurrency } from '@/utils/formatCurrency';
import type { RateCardResponse } from '@/types/rateCard.types';

interface Props {
  projectId: number;
  projectCode: string;
  open: boolean;
  onClose: () => void;
}

export const RateCardManager = ({ projectId, projectCode, open, onClose }: Props) => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null); // State để biết đang sửa bản ghi nào
  
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  // 1. Fetch Data
  const { data: rateCards, isLoading } = useQuery({
    queryKey: ['rate-cards', projectId],
    queryFn: () => rateCardService.getByProject(projectId),
    enabled: open
  });

  const { data: jobTitles } = useQuery({ queryKey: ['job-titles'], queryFn: masterDataService.getJobTitles });
  const { data: levels } = useQuery({ queryKey: ['levels'], queryFn: masterDataService.getAllLevels });

  // 2. Mutations (Thêm, Sửa, Xóa)
  
  // Create
  const { mutate: createRateCard, isPending: isCreatingPending } = useMutation({
    mutationFn: rateCardService.create,
    onSuccess: () => {
      message.success('Thiết lập đơn giá thành công!');
      handleReset();
      queryClient.invalidateQueries({ queryKey: ['rate-cards', projectId] });
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi tạo Rate Card')
  });

  // Update
  const { mutate: updateRateCard, isPending: isUpdatingPending } = useMutation({
    mutationFn: (values: any) => rateCardService.update(editingId!, values),
    onSuccess: () => {
      message.success('Cập nhật thành công!');
      handleReset();
      queryClient.invalidateQueries({ queryKey: ['rate-cards', projectId] });
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi cập nhật Rate Card')
  });

  // Delete
  const { mutate: deleteRateCard, isPending: isDeletingPending } = useMutation({
    mutationFn: rateCardService.delete,
    onSuccess: () => {
      message.success('Đã xóa đơn giá');
      queryClient.invalidateQueries({ queryKey: ['rate-cards', projectId] });
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Không thể xóa đơn giá')
  });

  // Helpers
  const handleReset = () => {
      setIsCreating(false);
      setEditingId(null);
      form.resetFields();
  };

  const handleEdit = (record: RateCardResponse) => {
      setEditingId(record.id);
      setIsCreating(true);
      
      // Fill dữ liệu cũ vào form
      form.setFieldsValue({
          roleId: record.roleId,
          levelId: record.levelId,
          unitPrice: record.unitPrice,
          dateRange: [
              dayjs(record.effectiveStartDate),
              record.effectiveEndDate ? dayjs(record.effectiveEndDate) : null
          ]
      });
  };

  const handleSubmit = (values: any) => {
    const payload = {
      projectId,
      roleId: values.roleId,
      levelId: values.levelId,
      unitPrice: values.unitPrice,
      currency: 'USD',
      unitTime: 'MONTHLY',
      effectiveStartDate: formatDate.toAPI(values.dateRange[0]),
      effectiveEndDate: values.dateRange[1] ? formatDate.toAPI(values.dateRange[1]) : undefined,
    };

    if (editingId) {
        updateRateCard(payload);
    } else {
        createRateCard(payload);
    }
  };

  // 3. Columns
  const columns = [
    { title: 'Role', dataIndex: 'roleName', key: 'role' },
    { title: 'Level', dataIndex: 'levelName', key: 'level', render: (t: string) => <Tag color="blue">{t}</Tag> },
    { 
      title: 'Unit Price', dataIndex: 'unitPrice', key: 'price', 
      render: (val: number, r: RateCardResponse) => <strong style={{ color: 'green' }}>{formatCurrency(val, r.currency)}</strong> 
    },
    { 
      title: 'Hiệu lực', key: 'period', 
      render: (_: any, r: RateCardResponse) => (
        <span>
          {formatDate.toDisplay(r.effectiveStartDate)} 
          {' -> '} 
          {r.effectiveEndDate ? formatDate.toDisplay(r.effectiveEndDate) : <Tag>Vô thời hạn</Tag>}
        </span>
      ) 
    },
    {
        title: 'Hành động',
        key: 'action',
        align: 'center' as const,
        render: (_: any, record: RateCardResponse) => (
            <Space>
                <Tooltip title="Chỉnh sửa giá/ngày">
                    <Button 
                        type="text" 
                        icon={<EditOutlined style={{ color: '#faad14' }} />} 
                        onClick={() => handleEdit(record)}
                    />
                </Tooltip>
                <Popconfirm
                    title="Xóa đơn giá này?"
                    description="Hành động này không thể hoàn tác."
                    onConfirm={() => deleteRateCard(record.id)}
                    okText="Xóa"
                    cancelText="Hủy"
                >
                    <Button 
                        type="text" 
                        icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />} 
                        loading={isDeletingPending} // Hiển thị loading khi đang xóa
                    />
                </Popconfirm>
            </Space>
        )
    }
  ];

  return (
    <Modal
      title={`Quản lý Rate Card - Dự án ${projectCode}`}
      open={open}
      onCancel={() => { onClose(); handleReset(); }}
      footer={null}
      width={900}
      destroyOnHidden
    >
      {!isCreating ? (
        <>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreating(true)}>
              Thêm Đơn Giá Mới
            </Button>
          </div>
          <Table 
            dataSource={rateCards || []} 
            columns={columns} 
            rowKey="id" 
            loading={isLoading} 
            pagination={{ pageSize: 5 }}
          />
        </>
      ) : (
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item name="roleId" label="Chức danh (Role)" rules={[{ required: true }]}>
              {/* Disable khi đang Edit để giữ nguyên Role, tránh lỗi logic */}
              <Select 
                disabled={!!editingId} 
                options={jobTitles?.filter((t:any) => t.isActive).map((t:any) => ({ label: t.name, value: t.id }))} 
                placeholder="Chọn Role" 
              />
            </Form.Item>
            
            <Form.Item name="levelId" label="Cấp bậc (Level)" rules={[{ required: true }]}>
               {/* Disable khi đang Edit */}
              <Select 
                disabled={!!editingId}
                options={levels?.filter((l:any) => l.isActive).map((l:any) => ({ label: l.name, value: l.id }))} 
                placeholder="Chọn Level" 
              />
            </Form.Item>

            <Form.Item name="unitPrice" label="Đơn giá (Monthly)" rules={[{ required: true }]}>
              <InputNumber 
                style={{ width: '100%' }} 
                prefix={<DollarOutlined />} 
                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value!.replace(/\$\s?|(,*)/g, '')}
              />
            </Form.Item>

            <Form.Item name="dateRange" label="Thời gian hiệu lực" rules={[{ required: true }]}>
              <DatePicker.RangePicker 
                style={{ width: '100%' }} 
                format="DD/MM/YYYY" 
                placeholder={['Ngày bắt đầu', 'Ngày kết thúc (Tùy chọn)']} 
                allowEmpty={[false, true]} 
              />
            </Form.Item>
          </div>
          
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleReset}>Hủy</Button>
            <Button 
                type="primary" 
                htmlType="submit" 
                loading={isCreatingPending || isUpdatingPending}
            >
                {editingId ? 'Cập nhật' : 'Lưu Rate Card'}
            </Button>
          </Space>
        </Form>
      )}
    </Modal>
  );
};