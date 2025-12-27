import { useState } from 'react';
import { Card, Tabs, Table, Button, Modal, Form, Input, Checkbox, message, Switch, App, InputNumber } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { masterDataService, type Department, type JobTitle, type Skill, type Level } from '../services/masterDataService';

export const MasterDataPage = () => {
  const [activeTab, setActiveTab] = useState('departments');
  
  return (
    <div style={{ padding: 24 }}>
      <Card title="Quản lý Danh mục (Master Data)" variant="borderless">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'departments', label: 'Phòng ban (Departments)', children: <DepartmentsTab /> },
            { key: 'job-titles', label: 'Chức danh (Job Titles)', children: <JobTitlesTab /> },
            { key: 'levels', label: 'Cấp bậc (Levels)', children: <LevelsTab /> },
            { key: 'skills', label: 'Kỹ năng (Skills)', children: <SkillsTab /> },
          ]}
        />
      </Card>
    </div>
  );
};

// --- 1. Sub-Component: Departments Tab ---
const DepartmentsTab = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data, isLoading } = useQuery({ queryKey: ['departments'], queryFn: masterDataService.getDepartments });

  const { mutate: create, isPending } = useMutation({
    mutationFn: masterDataService.createDepartment,
    onSuccess: () => {
      message.success('Tạo phòng ban thành công');
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    }
  });

  const { mutate: toggleStatus } = useMutation({
    mutationFn: masterDataService.toggleDepartmentStatus,
    onSuccess: () => { message.success('Đã cập nhật trạng thái'); queryClient.invalidateQueries({ queryKey: ['departments'] }); },
    onError: () => message.error('Lỗi cập nhật trạng thái')
  });

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100, render: (t:string) => <strong>{t}</strong> },
    { title: 'Tên phòng ban', dataIndex: 'name', key: 'name' },
    { title: 'Cost Center', dataIndex: 'costCenterCode', key: 'costCenter' },
    { 
      title: 'Trạng thái', dataIndex: 'isActive', key: 'isActive', width: 120, align: 'center' as const,
      render: (v: boolean, record: Department) => <Switch checked={v} checkedChildren="Active" unCheckedChildren="Inactive" onChange={() => toggleStatus(record.id)} />
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)} style={{ marginBottom: 16 }}>Thêm Phòng ban</Button>
      <Table rowKey="id" dataSource={data || []} columns={columns} loading={isLoading} />
      <Modal title="Thêm Phòng ban mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={form.submit} confirmLoading={isPending}>
        <Form form={form} layout="vertical" onFinish={create} initialValues={{ isActive: true }}>
          <Form.Item name="code" label="Mã phòng ban" rules={[{ required: true }]}> <Input placeholder="VD: IT" /> </Form.Item>
          <Form.Item name="name" label="Tên phòng ban" rules={[{ required: true }]}> <Input placeholder="VD: Info Tech" /> </Form.Item>
          <Form.Item name="costCenterCode" label="Mã Cost Center"> <Input placeholder="VD: CC-001" /> </Form.Item>
          <Form.Item name="isActive" valuePropName="checked"> <Checkbox>Đang hoạt động</Checkbox> </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// --- 2. Sub-Component: Job Titles Tab ---
const JobTitlesTab = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data, isLoading } = useQuery({ queryKey: ['job-titles'], queryFn: masterDataService.getJobTitles });

  const { mutate: create, isPending } = useMutation({
    mutationFn: masterDataService.createJobTitle,
    onSuccess: () => {
      message.success('Tạo chức danh thành công');
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['job-titles'] });
    },
    onError: (err: any) => message.error(err?.response?.data?.message || 'Lỗi')
  });

  const { mutate: toggleStatus } = useMutation({
    mutationFn: masterDataService.toggleJobTitleStatus,
    onSuccess: () => { message.success('Đã cập nhật trạng thái'); queryClient.invalidateQueries({ queryKey: ['job-titles'] }); }
  });

  const columns = [
    { title: 'Tên chức danh', dataIndex: 'name', key: 'name', width: '30%', render: (t: string) => <strong>{t}</strong> },
    { title: 'Mã', dataIndex: 'code', key: 'code', width: '20%' },
    { title: 'Mô tả', dataIndex: 'description', key: 'description' },
    {
      title: 'Trạng thái', dataIndex: 'isActive', key: 'isActive', width: 120, align: 'center' as const,
      render: (v: boolean, record: JobTitle) => <Switch checked={v} checkedChildren="Active" unCheckedChildren="Inactive" onChange={() => toggleStatus(record.id)} />
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)} style={{ marginBottom: 16 }}>Thêm Chức danh</Button>
      <Table rowKey="id" dataSource={data || []} columns={columns} loading={isLoading} />
      <Modal title="Thêm Chức danh mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={form.submit} confirmLoading={isPending}>
        <Form form={form} layout="vertical" onFinish={create} initialValues={{ isActive: true }}>
          <Form.Item name="name" label="Tên chức danh" rules={[{ required: true }]}> <Input placeholder="VD: Senior Dev" /> </Form.Item>
          <Form.Item name="code" label="Mã chức danh" rules={[{ required: true }]}> <Input placeholder="VD: SE_SR" /> </Form.Item>
          <Form.Item name="description" label="Mô tả"> <Input.TextArea rows={2} /> </Form.Item>
          <Form.Item name="isActive" valuePropName="checked"> <Checkbox>Đang hoạt động</Checkbox> </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// --- 3. Sub-Component: Levels Tab (MỚI BỔ SUNG) ---
const LevelsTab = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data, isLoading } = useQuery({ 
    queryKey: ['levels'], 
    queryFn: masterDataService.getAllLevels 
  });

  const { mutate: create, isPending } = useMutation({
    mutationFn: masterDataService.createLevel,
    onSuccess: () => {
      message.success('Tạo cấp bậc thành công');
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['levels'] });
    },
    onError: (err: any) => message.error(err?.response?.data?.message || 'Lỗi')
  });

  const { mutate: toggleStatus } = useMutation({
    mutationFn: masterDataService.toggleLevelStatus,
    onSuccess: () => { message.success('Đã cập nhật trạng thái'); queryClient.invalidateQueries({ queryKey: ['levels'] }); }
  });

  const columns = [
    { title: 'Tên Level', dataIndex: 'name', key: 'name', width: '25%', render: (t: string) => <strong>{t}</strong> },
    { title: 'Mã (Code)', dataIndex: 'code', key: 'code', width: '15%' },
    { title: 'Rank', dataIndex: 'rankOrder', key: 'rankOrder', width: '10%', sorter: (a: Level, b: Level) => a.rankOrder - b.rankOrder },
    { title: 'Mô tả', dataIndex: 'description', key: 'description' },
    {
      title: 'Trạng thái', dataIndex: 'isActive', key: 'isActive', width: 120, align: 'center' as const,
      render: (v: boolean, record: Level) => <Switch checked={v} checkedChildren="Active" unCheckedChildren="Inactive" onChange={() => toggleStatus(record.id)} />
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)} style={{ marginBottom: 16 }}>Thêm Cấp bậc (Level)</Button>
      <Table rowKey="id" dataSource={data || []} columns={columns} loading={isLoading} pagination={{ pageSize: 10 }} />
      <Modal title="Thêm Cấp bậc mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={form.submit} confirmLoading={isPending}>
        <Form form={form} layout="vertical" onFinish={create} initialValues={{ isActive: true, rankOrder: 1 }}>
          <Form.Item name="name" label="Tên Level" rules={[{ required: true }]}> <Input placeholder="VD: Fresher, Junior" /> </Form.Item>
          <Form.Item name="code" label="Mã Level" rules={[{ required: true }]}> <Input placeholder="VD: L1, L2" /> </Form.Item>
          <Form.Item name="rankOrder" label="Thứ tự (Rank)" rules={[{ required: true }]} help="Số càng lớn cấp càng cao (VD: 1=Fresher, 5=Principal)"> 
             <InputNumber min={1} style={{ width: '100%' }} /> 
          </Form.Item>
          <Form.Item name="description" label="Mô tả"> <Input.TextArea rows={2} /> </Form.Item>
          <Form.Item name="isActive" valuePropName="checked"> <Checkbox>Đang hoạt động</Checkbox> </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// --- 4. Sub-Component: Skills Tab ---
const SkillsTab = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const { data, isLoading } = useQuery({ queryKey: ['skills'], queryFn: masterDataService.getSkills });

  const { mutate: create, isPending } = useMutation({
    mutationFn: masterDataService.createSkill,
    onSuccess: () => {
      message.success('Tạo Skill thành công');
      setIsModalOpen(false);
      form.resetFields();
      queryClient.invalidateQueries({ queryKey: ['skills'] });
    }
  });

  const { mutate: toggleStatus } = useMutation({
    mutationFn: masterDataService.toggleSkillStatus,
    onSuccess: () => { message.success('Đã cập nhật trạng thái'); queryClient.invalidateQueries({ queryKey: ['skills'] }); },
    onError: () => message.error('Lỗi cập nhật trạng thái')
  });

  const columns = [
    { title: 'Tên Kỹ năng', dataIndex: 'name', key: 'name', width: '40%', render: (t: string) => <strong>{t}</strong> },
    { title: 'Nhóm (Category)', dataIndex: 'category', key: 'category' },
    {
      title: 'Trạng thái', dataIndex: 'isActive', key: 'isActive', width: 120, align: 'center' as const,
      render: (v: boolean, record: Skill) => <Switch checked={v} checkedChildren="Active" unCheckedChildren="Inactive" onChange={() => toggleStatus(record.id)} />
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)} style={{ marginBottom: 16 }}>Thêm Skill</Button>
      <Table rowKey="id" dataSource={data || []} loading={isLoading} columns={columns} />
      <Modal title="Thêm Skill mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={form.submit} confirmLoading={isPending}>
        <Form form={form} layout="vertical" onFinish={create} initialValues={{ isActive: true }}>
          <Form.Item name="name" label="Tên Skill" rules={[{ required: true, message: 'Vui lòng nhập tên skill' }]}> <Input /> </Form.Item>
          <Form.Item name="category" label="Nhóm (Category)"> <Input placeholder="VD: Backend, Frontend" /> </Form.Item>
          <Form.Item name="isActive" valuePropName="checked"> <Checkbox>Đang hoạt động</Checkbox> </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};