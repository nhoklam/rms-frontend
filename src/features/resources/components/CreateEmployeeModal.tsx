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

  // 1. Fetch Master Data để điền vào Dropdown
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: userService.getUsers, enabled: open });
  const { data: depts } = useQuery({ queryKey: ['departments'], queryFn: masterDataService.getDepartments });
  const { data: titles } = useQuery({ queryKey: ['job-titles'], queryFn: masterDataService.getJobTitles });
  const { data: levels } = useQuery({ queryKey: ['levels'], queryFn: masterDataService.getAllLevels });

  // Lọc dữ liệu Active (Đang hoạt động)
  const activeDepts = depts?.filter((d: any) => d.isActive);
  const activeTitles = titles?.filter((t: any) => t.isActive);
  const activeLevels = levels?.filter((l: any) => l.isActive);
  
  // Lọc User chưa bị khóa để liên kết
  const availableUsers = users?.filter((u: any) => u.isActive && !u.employeeId);

  // 2. Mutation gọi API tạo mới
  const { mutate, isPending } = useMutation({
    mutationFn: employeeService.createEmployee,
    onSuccess: () => {
      message.success('Tạo hồ sơ nhân viên thành công!');
      onCancel();
      form.resetFields();
      // Làm mới danh sách ở trang Search
      queryClient.invalidateQueries({ queryKey: ['resources-search'] }); 
    },
    onError: (err: any) => {
      message.error(err.response?.data?.message || 'Lỗi khi tạo hồ sơ nhân viên');
    }
  });

  const handleSubmit = (values: any) => {
    // Chuẩn bị payload đúng định dạng Backend yêu cầu
    const payload: EmployeeCreateRequest = {
      userId: values.userId, // ID của User hệ thống
      employeeCode: values.employeeCode,
      departmentId: values.departmentId,
      jobTitleId: values.jobTitleId,
      levelId: values.levelId,
      // Format ngày tháng chuẩn YYYY-MM-DD
      joinDate: dayjs(values.joinDate).format('YYYY-MM-DD'),
      salary: values.salary,
      status: values.status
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
          {/* Chọn User Hệ Thống (Bắt buộc để liên kết) */}
          <Form.Item name="userId" label="Tài khoản liên kết" rules={[{ required: true, message: 'Vui lòng chọn tài khoản User' }]}>
            <Select 
              placeholder="Chọn User hệ thống..." 
              showSearch
              filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
              options={availableUsers?.map((u: any) => ({ label: `${u.fullName} (${u.username})`, value: u.id }))}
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
              { label: 'Thử việc (Probation)', value: 'PROBATION' },
              { label: 'Chính thức (Official)', value: 'OFFICIAL' }
            ]} />
          </Form.Item>

          <Form.Item name="salary" label="Mức lương cơ bản">
            <InputNumber 
                style={{ width: '100%' }} 
                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={value => value!.replace(/\$\s?|(,*)/g, '')}
                addonAfter="VND"
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};