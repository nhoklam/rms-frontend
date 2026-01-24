import { useEffect } from 'react';
import { Modal, Form, DatePicker, InputNumber, App } from 'antd';
import { useMutation } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { allocationService, type UpdateAllocationRequest } from '../services/allocationService';
import type { AllocationResponse } from '@/types/allocation.types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  allocation: AllocationResponse | null;
}

export const UpdateAllocationModal = ({ open, onClose, onSuccess, allocation }: Props) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();

  const { mutate, isPending } = useMutation({
    mutationFn: (data: UpdateAllocationRequest) => allocationService.update(allocation!.id, data),
    onSuccess: () => {
      message.success('Cập nhật thành công!');
      onClose();
      onSuccess();
    },
    onError: (err: any) => {
      message.error(err.response?.data?.message || 'Lỗi cập nhật');
    }
  });

  useEffect(() => {
    if (open && allocation) {
      form.setFieldsValue({
        effortPercentage: allocation.effortPercentage,
        endDate: dayjs(allocation.endDate)
      });
    }
  }, [open, allocation, form]);

  const handleSubmit = (values: any) => {
    if (!allocation) return;
    
    // Chỉ gửi những trường thay đổi + version
    const payload: UpdateAllocationRequest = {
      effortPercentage: values.effortPercentage,
      endDate: values.endDate.format('YYYY-MM-DD'),
      version: allocation.version 
    };
    mutate(payload);
  };

  return (
    <Modal
      title="Cập nhật Phân bổ (Update Allocation)"
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={isPending}
      destroyOnClose
    >
      <div style={{ marginBottom: 16 }}>
        <div><b>Dự án:</b> {allocation?.projectName}</div>
        <div><b>Nhân viên:</b> {allocation?.employeeName} ({allocation?.employeeCode})</div>
      </div>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item 
          name="endDate" 
          label="Ngày kết thúc (End Date)" 
          rules={[{ required: true }]}
        >
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>

        <Form.Item 
          name="effortPercentage" 
          label="Effort (%)" 
          rules={[{ required: true }, { type: 'number', min: 1, max: 100 }]}
        >
          <InputNumber min={1} max={100} style={{ width: '100%' }} addonAfter="%" />
        </Form.Item>
      </Form>
    </Modal>
  );
};