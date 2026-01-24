import { useState } from 'react';
import { 
  Card, Table, Tag, Button, Modal, Form, Input, 
  Select, Switch, App, Tooltip 
} from 'antd';
import { PlusOutlined, UserOutlined, MailOutlined, LockOutlined, EditOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, type UserCreateRequest, type UserResponse } from '../services/userService';
import type { ColumnsType } from 'antd/es/table';

export const UserManagementPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const { message, notification } = App.useApp(); // Dùng Hook App là chuẩn nhất cho Antd v5

  // 1. Fetch Users
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: userService.getUsers,
  });

  // 2. Mutation
  const { mutate: saveUser, isPending } = useMutation({
    mutationFn: (values: UserCreateRequest) => {
      const payload = { ...values };
      if (editingUser) {
        // Backend DTO mới đã cho phép null, nhưng ta cứ xóa field rỗng cho sạch
        if (!payload.password) delete (payload as any).password;
        return userService.updateUser(editingUser.id, payload);
      } else {
        return userService.createUser(payload);
      }
    },
    onSuccess: () => {
      message.success(editingUser ? 'Cập nhật thành công!' : 'Tạo mới thành công!');
      handleCloseModal();
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err: any) => {
      const errorMsg = err.response?.data?.message || 'Có lỗi xảy ra';
      // Hiển thị notification tại đây để dùng đúng Context
      notification.error({
        message: 'Lỗi',
        description: errorMsg,
      });
    }
  });

  const { mutate: toggleStatus } = useMutation({
      mutationFn: userService.toggleStatus,
      onSuccess: () => {
          message.success('Cập nhật trạng thái thành công');
          queryClient.invalidateQueries({ queryKey: ['users'] });
      },
      onError: () => message.error('Không thể cập nhật trạng thái')
  });

  // Helpers
  const handleEdit = (record: UserResponse) => {
    setEditingUser(record);
    setIsModalOpen(true);
    // Dùng setTimeout nhỏ để đảm bảo form instance đã mount vào Modal
    setTimeout(() => {
        form.setFieldsValue({
            username: record.username,
            fullName: record.fullName,
            email: record.email,
            roles: record.roles,
            password: '' 
        });
    }, 50);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const columns: ColumnsType<UserResponse> = [
    { title: 'ID', dataIndex: 'id', width: 60, align: 'center' },
    { title: 'Tài khoản', dataIndex: 'username', key: 'username', render: (t) => <strong>{t}</strong> },
    { title: 'Họ tên', dataIndex: 'fullName', key: 'fullName' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { 
      title: 'Quyền', dataIndex: 'roles', key: 'roles',
      render: (roles: string[]) => (
        <>
          {roles.map(role => (
            <Tag key={role} color={role === 'ROLE_ADMIN' ? 'red' : 'blue'}>
              {role.replace('ROLE_', '')}
            </Tag>
          ))}
        </>
      )
    },
    {
      title: 'Active', dataIndex: 'isActive', key: 'isActive', align: 'center',
      render: (active, record) => <Switch checked={active} onChange={() => toggleStatus(record.id)} />
    },
    {
      title: 'Action', key: 'action', align: 'center',
      render: (_, record) => (
        <Tooltip title="Sửa">
          <Button type="text" icon={<EditOutlined style={{ color: '#1677ff' }} />} onClick={() => handleEdit(record)} />
        </Tooltip>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="Quản lý Người dùng" extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>Thêm User</Button>}>
        <Table rowKey="id" dataSource={users || []} columns={columns} loading={isLoading} />
      </Card>

      <Modal
        title={editingUser ? "Cập nhật User" : "Tạo User mới"}
        open={isModalOpen}
        onCancel={handleCloseModal}
        onOk={form.submit}
        confirmLoading={isPending}
        destroyOnHidden={false}
        forceRender
      >
        <Form form={form} layout="vertical" onFinish={saveUser} preserve={false}>
          <Form.Item name="username" label="Tên đăng nhập" rules={[{ required: true }]}>
            <Input prefix={<UserOutlined />} disabled={!!editingUser} autoComplete="username" />
          </Form.Item>
          
          <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true }]}>
            <Input placeholder="Nguyễn Văn A" />
          </Form.Item>
          
          <Form.Item name="email" label="Email" rules={[{ required: true }, { type: 'email' }]}>
            <Input prefix={<MailOutlined />} autoComplete="email" />
          </Form.Item>
          
          <Form.Item 
            name="password" 
            label={editingUser ? "Mật khẩu mới (Bỏ trống nếu không đổi)" : "Mật khẩu"}
            rules={editingUser ? [] : [{ required: true, min: 6 }]}
          >
            {/* Thêm autoComplete để fix warning DOM */}
            <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
          </Form.Item>
          
          <Form.Item name="roles" label="Phân quyền" rules={[{ required: true }]}>
            <Select mode="multiple" placeholder="Chọn vai trò">
              <Select.Option value="ROLE_ADMIN">Administrator</Select.Option>
              <Select.Option value="ROLE_RM">Resource Manager</Select.Option>
              <Select.Option value="ROLE_PM">Project Manager</Select.Option>
              <Select.Option value="ROLE_EMP">Employee</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};