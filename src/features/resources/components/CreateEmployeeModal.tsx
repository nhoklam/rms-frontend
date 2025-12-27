import { Modal, Form, Input, Select, DatePicker, InputNumber, App } from 'antd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { masterDataService } from '@/features/admin/services/masterDataService';
import { userService } from '@/features/admin/services/userService';
import { employeeService, type EmployeeCreateRequest } from '../services/employeeService';
import dayjs from 'dayjs';

interface Props {
  open: boolean;
  onCancel: () => void;
}

export const CreateEmployeeModal = ({ open, onCancel }: Props) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  // 1. Fetch Master Data
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: userService.getUsers, enabled: open });
  const { data: depts } = useQuery({ queryKey: ['departments'], queryFn: masterDataService.getDepartments });
  const { data: titles } = useQuery({ queryKey: ['job-titles'], queryFn: masterDataService.getJobTitles });
  const { data: levels } = useQuery({ queryKey: ['levels'], queryFn: masterDataService.getAllLevels });

  // --- [FIX LỖI TS2339] ---
  // Sử dụng (d: any), (t: any), (l: any) để TypeScript không báo lỗi thiếu thuộc tính isActive
  const activeDepts = depts?.filter((d: any) => d.isActive);
  const activeTitles = titles?.filter((t: any) => t.isActive);
  const activeLevels = levels?.filter((l: any) => l.isActive);
  
  // Filter users chưa có employee profile và đang active
  const availableUsers = users?.filter((u: any) => u.isActive); 

  // 2. Mutation
  const { mutate, isPending } = useMutation({
    mutationFn: employeeService.createEmployee,
    onSuccess: () => {
      message.success('Tạo hồ sơ nhân viên thành công');
      onCancel();
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['resources-search'] }); // Refresh list
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi tạo mới')
  });

  const handleSubmit = (values: any) => {
    const payload: EmployeeCreateRequest = {
      ...values,
      joinDate: dayjs(values.joinDate).format('YYYY-MM-DD'),
    };
    mutate(payload);
  };

  return (
    <Modal
      title="Tạo Hồ Sơ Nhân Sự Mới"
      open={open}
      onCancel={onCancel}
      onOk={form.submit}
      confirmLoading={isPending}
      width={700}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Form.Item name="userId" label="Tài khoản liên kết" rules={[{ required: true }]}>
            <Select 
              placeholder="Chọn User hệ thống" 
              options={availableUsers?.map((u: any) => ({ label: `${u.fullName} (${u.username})`, value: u.id }))}
              showSearch
              filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
            />
          </Form.Item>
          
          <Form.Item name="employeeCode" label="Mã nhân viên" rules={[{ required: true }]}>
            <Input placeholder="VD: EMP001" />
          </Form.Item>

          <Form.Item name="departmentId" label="Phòng ban" rules={[{ required: true }]}>
            <Select options={activeDepts?.map((d: any) => ({ label: d.name, value: d.id }))} />
          </Form.Item>

          <Form.Item name="jobTitleId" label="Chức danh" rules={[{ required: true }]}>
            <Select options={activeTitles?.map((t: any) => ({ label: t.name, value: t.id }))} />
          </Form.Item>

          <Form.Item name="levelId" label="Cấp bậc (Level)" rules={[{ required: true }]}>
            <Select options={activeLevels?.map((l: any) => ({ label: l.name, value: l.id }))} />
          </Form.Item>

          <Form.Item name="joinDate" label="Ngày gia nhập" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>

          <Form.Item name="status" label="Trạng thái" initialValue="PROBATION">
            <Select options={[
              { label: 'Thử việc', value: 'PROBATION' },
              { label: 'Chính thức', value: 'OFFICIAL' }
            ]} />
          </Form.Item>

          <Form.Item name="salary" label="Mức lương cơ bản">
            <InputNumber 
                style={{ width: '100%' }} 
                formatter={value => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value!.replace(/\$\s?|(,*)/g, '')}
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};