import { useState, useEffect } from 'react';
import { Modal, Form, Select, DatePicker, InputNumber, Input, Alert, App } from 'antd';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dayjs, { type Dayjs } from 'dayjs';
import { useQuery } from '@tanstack/react-query';

import { useProjects } from '@/features/projects/hooks/useProjects';
import type { ResourceAvailability } from '@/features/resources/services/resourceService';
// [FIX] Import từ folder types
import type { AllocationRequest } from '@/types/allocation.types';

import { useCreateAllocation } from '../hooks/useCreateAllocation';
import { resourceService } from '@/features/resources/services/resourceService';
import { formatDate } from '@/utils/formatDate';

const { RangePicker } = DatePicker;

// --- Zod Schema ---
const allocationSchema = z.object({
  projectId: z.number().min(1, 'Vui lòng chọn dự án'),
  roleInProject: z.string().min(1, 'Vui lòng nhập vai trò'),
  effortPercentage: z.number().min(1, 'Tối thiểu 1%').max(100, 'Tối đa 100%'),
  dateRange: z.array(z.any())
    .length(2, 'Vui lòng chọn thời gian')
    .refine((val) => val && val[0] && val[1], { message: 'Vui lòng chọn ngày bắt đầu và kết thúc' }),
});

type AllocationFormData = z.infer<typeof allocationSchema>;

interface AllocationModalProps {
  open: boolean;
  resource: ResourceAvailability;
  onClose: () => void;
  onSuccess: () => void;
}

export const AllocationModal = ({
  open,
  resource,
  onClose,
  onSuccess,
}: AllocationModalProps) => {
  const [version, setVersion] = useState<number>(0);
  const [conflictError, setConflictError] = useState<string | null>(null);

  const { message } = App.useApp();
  const { data: projects, isLoading: isLoadingProjects } = useProjects();

  const { control, handleSubmit, formState: { errors }, reset } = useForm<AllocationFormData>({
    resolver: zodResolver(allocationSchema),
    defaultValues: {
      effortPercentage: resource.availableCapacity > 0 ? resource.availableCapacity : 100,
      dateRange: [null, null], 
    },
  });

  // [FIX] Đã xóa dòng khai báo effortPercentage không dùng tới

  // Lấy dữ liệu mới nhất để lấy version thực tế
  const { data: latestData, refetch: refetchVersion } = useQuery({
    queryKey: ['resource-detail', resource.employeeId],
    queryFn: () => resourceService.getAvailability(resource.employeeId),
    enabled: open,
  });

  // [FIX] Cập nhật version khi lấy được dữ liệu mới
  useEffect(() => {
    if (latestData) {
      // Nếu API trả về version, dùng nó. Nếu không, fallback về 0.
      setVersion(latestData.version ?? 0);
    }
  }, [latestData]);

  const { mutate: createAllocation, isPending } = useCreateAllocation();

  const onSubmit = (data: AllocationFormData) => {
    setConflictError(null);
    
    const startDate = data.dateRange[0] ? formatDate.toAPI(data.dateRange[0]) : '';
    const endDate = data.dateRange[1] ? formatDate.toAPI(data.dateRange[1]) : '';

    const payload: AllocationRequest = {
      employeeId: resource.employeeId,
      projectId: data.projectId,
      roleInProject: data.roleInProject,
      effortPercentage: data.effortPercentage,
      startDate: startDate,
      endDate: endDate,
      version: version, // Gửi version chính xác lên Backend để tránh lỗi 409
    };

    createAllocation(payload, {
      onSuccess: () => {
        message.success('Phân bổ nguồn lực thành công!');
        reset();
        onSuccess();
      },
      onError: (error: any) => {
        if (error.response?.status === 409) {
          setConflictError(
            'Dữ liệu nhân viên đã thay đổi bởi người khác. Hệ thống đã tự động tải lại dữ liệu mới, vui lòng thử lại.'
          );
          refetchVersion(); // Tải lại version mới
        } else {
          const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra';
          message.error(errorMsg);
        }
      },
    });
  };

  const handleClose = () => {
    reset();
    setConflictError(null);
    onClose();
  };

  return (
    <Modal
      title={`Book Resource: ${resource.fullName}`}
      open={open}
      onOk={handleSubmit(onSubmit)}
      onCancel={handleClose}
      confirmLoading={isPending}
      width={600}
      okText="Lưu (Book)"
      cancelText="Hủy"
      // [FIX] Dùng destroyOnHidden thay vì destroyOnClose để tránh warning
      destroyOnHidden={true} 
    >
      {conflictError && (
        <Alert
          // [FIX] Sửa cách hiển thị Alert để tránh warning deprecated message
          message={<span style={{ fontWeight: 600 }}>Lỗi xung đột dữ liệu (Optimistic Lock)</span>}
          description={conflictError}
          type="error"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      <div style={{ marginBottom: 16, background: '#f5f5f5', padding: 12, borderRadius: 8 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <span><strong>Mã NV:</strong> {resource.employeeCode}</span>
            <span><strong>Level:</strong> {resource.levelName}</span>
            <span><strong>Vị trí:</strong> {resource.jobTitle}</span>
            <span style={{ color: resource.availableCapacity > 0 ? 'green' : 'red' }}>
                <strong>Khả dụng:</strong> {resource.availableCapacity}%
            </span>
        </div>
      </div>

      <Form layout="vertical">
        <Form.Item
          label="Dự án"
          required
          validateStatus={errors.projectId ? 'error' : ''}
          help={errors.projectId?.message}
        >
          <Controller
            name="projectId"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                placeholder="Chọn dự án..."
                showSearch
                optionFilterProp="label"
                loading={isLoadingProjects}
                options={projects?.map(p => ({ label: `${p.code} - ${p.name}`, value: p.id }))}
              />
            )}
          />
        </Form.Item>

        <Form.Item
          label="Thời gian (Từ ngày - Đến ngày)"
          required
          validateStatus={errors.dateRange ? 'error' : ''}
          help={errors.dateRange?.message?.toString()}
        >
          <Controller
            name="dateRange"
            control={control}
            render={({ field }) => (
              <RangePicker
                {...field}
                value={field.value as unknown as [Dayjs | null, Dayjs | null]} 
                style={{ width: '100%' }}
                format="DD/MM/YYYY"
                placeholder={['Bắt đầu', 'Kết thúc']}
                // Backend đã hỗ trợ @FutureOrPresent, có thể bỏ disabledDate hoặc giữ để UX tốt hơn
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            )}
          />
        </Form.Item>

        <Form.Item
          label="Vai trò (Role)"
          required
          validateStatus={errors.roleInProject ? 'error' : ''}
          help={errors.roleInProject?.message}
        >
          <Controller
            name="roleInProject"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="VD: Backend Developer" />
            )}
          />
        </Form.Item>

        <Form.Item
          label={`Effort (%) - Tối đa: ${resource.availableCapacity}%`}
          required
          validateStatus={errors.effortPercentage ? 'error' : ''}
          help={errors.effortPercentage?.message}
        >
          <Controller
            name="effortPercentage"
            control={control}
            render={({ field }) => (
            <InputNumber
              {...field}
              min={1}
              max={100} 
              style={{ width: '100%' }}
              formatter={(value) => `${value}%`}
              parser={(value) => value?.replace('%', '') as unknown as number}
            />
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};