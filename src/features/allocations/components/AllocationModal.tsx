import { useEffect } from 'react';
import { Modal, Form, Select, DatePicker, Input, InputNumber, Checkbox, App, Alert } from 'antd';
import { useQuery, useMutation } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { projectService } from '@/features/projects/services/projectService';
import { allocationService, type CreateAllocationRequest } from '../services/allocationService';
import type { ResourceAvailability } from '@/features/resources/services/resourceService';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  resource: ResourceAvailability | null; // Nhân viên đang được book
}

export const AllocationModal = ({ open, onClose, onSuccess, resource }: Props) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();

  // 1. Fetch danh sách dự án Active để chọn
  const { data: projects } = useQuery({
    queryKey: ['projects-list'],
    queryFn: projectService.getAll,
    staleTime: 5 * 60 * 1000,
  });

  // 2. Mutation tạo Booking
  const { mutate, isPending, error } = useMutation({
    mutationFn: allocationService.create,
    onSuccess: () => {
      message.success(`Đã book thành công cho ${resource?.fullName}`);
      onClose();
      onSuccess(); // Refresh lại bảng search
    },
    onError: (err: any) => {
      // Backend sẽ trả về 409 Conflict nếu version sai
      if (err.response?.status === 409) {
        message.error("Dữ liệu nhân sự đã thay đổi. Vui lòng tìm kiếm lại.");
      } else {
        message.error(err.response?.data?.message || "Lỗi khi tạo booking");
      }
    }
  });

  // Reset form khi mở modal
  useEffect(() => {
    if (open && resource) {
      form.resetFields();
      form.setFieldsValue({
        effortPercentage: resource.availableCapacity // Gợi ý max capacity
      });
    }
  }, [open, resource, form]);

  const handleSubmit = (values: any) => {
    if (!resource) return;

    const payload: CreateAllocationRequest = {
      employeeId: resource.employeeId,
      projectId: values.projectId,
      roleInProject: values.roleInProject,
      effortPercentage: values.effortPercentage,
      startDate: values.dateRange[0].format('YYYY-MM-DD'),
      endDate: values.dateRange[1].format('YYYY-MM-DD'),
      isShadow: values.isShadow,
      version: resource.version // [QUAN TRỌNG] Gửi version lên để check conflict
    };

    mutate(payload);
  };

  return (
    <Modal
      title={`Book nhân sự: ${resource?.fullName} (${resource?.employeeCode})`}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={isPending}
      destroyOnClose
    >
      {/* Hiển thị thông tin Capacity hiện tại */}
      <Alert 
        message={`Capacity còn trống: ${resource?.availableCapacity}%`} 
        type="info" 
        showIcon 
        style={{ marginBottom: 16 }} 
      />

      {error && (
         <Alert message="Lỗi" description={(error as any).response?.data?.message} type="error" showIcon style={{marginBottom: 16}} />
      )}

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item name="projectId" label="Dự án" rules={[{ required: true, message: 'Vui lòng chọn dự án' }]}>
          <Select 
            placeholder="Chọn dự án..." 
            showSearch
            optionFilterProp="children"
          >
            {projects?.map(p => (
              <Select.Option key={p.id} value={p.id}>
                {p.name} ({p.code})
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="roleInProject" label="Vai trò (Role)" rules={[{ required: true }]}>
          <Input placeholder="VD: Java Developer, QA..." />
        </Form.Item>

        <Form.Item name="dateRange" label="Thời gian (Start - End)" rules={[{ required: true }]}>
          <DatePicker.RangePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>

        <Form.Item label="Effort (%)">
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <Form.Item 
              name="effortPercentage" 
              noStyle 
              rules={[
                { required: true },
                { type: 'number', min: 1, max: 100, message: '1-100%' },
                // Custom Validator: Không cho nhập quá capacity
                () => ({
                  validator(_, value) {
                    if (resource && value > resource.availableCapacity) {
                      return Promise.reject(new Error('Vượt quá capacity còn lại!'));
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <InputNumber min={1} max={100} style={{ width: 120 }} addonAfter="%" />
            </Form.Item>
            
            <Form.Item name="isShadow" valuePropName="checked" noStyle>
              <Checkbox>Shadow (Không tính doanh thu)</Checkbox>
            </Form.Item>
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};  