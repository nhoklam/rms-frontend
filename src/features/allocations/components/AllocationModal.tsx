import { useState, useEffect } from 'react';
import { Modal, Form, Select, DatePicker, InputNumber, Input, Alert } from 'antd';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dayjs, { type Dayjs } from 'dayjs'; // Import type Dayjs
import { useQuery } from '@tanstack/react-query';

import { useProjects } from '@/features/projects/hooks/useProjects';
import type { ResourceAvailabilityResponse } from '@/types/resource.types';
import type { AllocationRequest } from '@/types/allocation.types';

import { useCreateAllocation } from '../hooks/useCreateAllocation';
import { resourceService } from '@/features/resources/services/resourceService';
import { formatDate } from '@/utils/formatDate';

const { RangePicker } = DatePicker;

// --- SỬA LỖI 1: Zod Schema ---
const allocationSchema = z.object({
  // ✅ Sửa: Dùng 'message' thay cho 'required_error' (hoặc 'invalid_type_error')
  projectId: z.number({ message: 'Project is required' }), 
  
  roleInProject: z.string().min(1, 'Role is required'),
  
  effortPercentage: z.number()
    .min(1, 'Effort must be at least 1%')
    .max(100, 'Effort cannot exceed 100%'),
    
  dateRange: z.tuple([z.any(), z.any()]),
});

type AllocationFormData = z.infer<typeof allocationSchema>;

interface AllocationModalProps {
  open: boolean;
  resource: ResourceAvailabilityResponse;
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

  const { data: projects, isLoading: isLoadingProjects } = useProjects();

  const { control, handleSubmit, formState: { errors }, reset, watch } = useForm<AllocationFormData>({
    resolver: zodResolver(allocationSchema),
    defaultValues: {
      effortPercentage: resource.availableCapacity,
      // Quan trọng: Khởi tạo dateRange là null/undefined để tránh lỗi controlled/uncontrolled
      dateRange: [null, null] as any, 
    },
  });

  const effortPercentage = watch('effortPercentage');

  const { data: latestData, refetch: refetchVersion } = useQuery({
    queryKey: ['resource-detail', resource.employeeId],
    queryFn: () => resourceService.getAvailability(resource.employeeId),
    enabled: open,
  });

  useEffect(() => {
    if (latestData) {
      setVersion(0); 
    }
  }, [latestData]);

  const { mutate: createAllocation, isPending } = useCreateAllocation();

  const onSubmit = (data: AllocationFormData) => {
    setConflictError(null);
    const [startDate, endDate] = data.dateRange;

    const payload: AllocationRequest = {
      employeeId: resource.employeeId,
      projectId: data.projectId,
      roleInProject: data.roleInProject,
      effortPercentage: data.effortPercentage,
      startDate: formatDate.toAPI(startDate),
      endDate: formatDate.toAPI(endDate),
      version: version,
    };

    createAllocation(payload, {
      onSuccess: () => {
        reset();
        onSuccess();
      },
      onError: (error: any) => {
        if (error.response?.status === 409) {
          setConflictError(
            'Data has been modified by another user. Please close and reopen this dialog to get the latest data.'
          );
          refetchVersion();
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
      okText="Create Allocation"
    >
      {conflictError && (
        <Alert
          message="Optimistic Lock Error"
          description={conflictError}
          type="error"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />
      )}

      <div style={{ marginBottom: 16 }}>
        <p><strong>Employee Code:</strong> {resource.employeeCode}</p>
        <p><strong>Job Title:</strong> {resource.jobTitle}</p>
        <p><strong>Level:</strong> {resource.levelName}</p>
        <p><strong>Available Capacity:</strong> {resource.availableCapacity}%</p>
      </div>

      <Form layout="vertical">
        <Form.Item
          label="Project"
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
                placeholder="Select project"
                showSearch
                optionFilterProp="label"
                loading={isLoadingProjects}
                options={projects?.map(p => ({ label: `${p.code} - ${p.name}`, value: p.id }))}
              />
            )}
          />
        </Form.Item>

        <Form.Item
          label="Date Range"
          required
          validateStatus={errors.dateRange ? 'error' : ''}
          help={errors.dateRange?.message?.toString()}
        >
          <Controller
            name="dateRange"
            control={control}
            render={({ field }) => (
              // --- SỬA LỖI 2: Ép kiểu value cho RangePicker ---
              <RangePicker
                {...field}
                value={field.value as unknown as [Dayjs | null, Dayjs | null]} 
                style={{ width: '100%' }}
                format="DD/MM/YYYY"
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            )}
          />
        </Form.Item>

        <Form.Item
          label="Role in Project"
          required
          validateStatus={errors.roleInProject ? 'error' : ''}
          help={errors.roleInProject?.message}
        >
          <Controller
            name="roleInProject"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="e.g. Backend Developer" />
            )}
          />
        </Form.Item>

        <Form.Item
          label={`Effort Percentage (Max: ${resource.availableCapacity}%)`}
          required
          validateStatus={errors.effortPercentage ? 'error' : ''}
          help={errors.effortPercentage?.message || 
                (effortPercentage > resource.availableCapacity 
                  ? 'Effort exceeds available capacity!' 
                  : '')}
        >
          <Controller
            name="effortPercentage"
            control={control}
            render={({ field }) => (
              <InputNumber
                {...field}
                min={1}
                max={resource.availableCapacity}
                style={{ width: '100%' }}
                addonAfter="%"
              />
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};