import { useState } from 'react';
import { Card, Descriptions, Avatar, Tag, Button, Modal, Form, Input, App } from 'antd';
import { UserOutlined, LockOutlined, KeyOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMutation } from '@tanstack/react-query';
import { authService, type ChangePasswordRequest } from '../services/authService';

export const ProfilePage = () => {
  const { user } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const { message, notification } = App.useApp();

  // Mutation đổi mật khẩu
  const { mutate: changePass, isPending } = useMutation({
    mutationFn: authService.changePassword,
    onSuccess: () => {
      message.success('Đổi mật khẩu thành công!');
      setIsModalOpen(false);
      form.resetFields();
    },
    onError: (err: any) => {
      notification.error({
        message: 'Lỗi đổi mật khẩu',
        description: err.response?.data?.message || 'Mật khẩu cũ không đúng hoặc có lỗi hệ thống.',
      });
    }
  });

  const handleSubmit = (values: any) => {
    const payload: ChangePasswordRequest = {
      oldPassword: values.oldPassword,
      newPassword: values.newPassword
    };
    changePass(payload);
  };

  return (
    <div style={{ padding: 24 }}>
      <Card 
        title="Thông tin cá nhân"
        extra={
          <Button icon={<KeyOutlined />} onClick={() => setIsModalOpen(true)}>
            Đổi mật khẩu
          </Button>
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
          <Avatar size={64} icon={<UserOutlined />} style={{ marginRight: 16, backgroundColor: '#1890ff' }} />
          <div>
            <h2 style={{ margin: 0 }}>{user?.fullName}</h2>
            <div style={{ marginTop: 8 }}>
              {user?.roles.map((role) => (
                <Tag color="blue" key={role}>{role.replace('ROLE_', '')}</Tag>
              ))}
            </div>
          </div>
        </div>

        <Descriptions bordered column={1}>
          <Descriptions.Item label="Tên đăng nhập (Username)"><strong>{user?.username}</strong></Descriptions.Item>
          <Descriptions.Item label="Mã nhân viên (ID)">{user?.employeeId ? `#${user.employeeId}` : 'N/A'}</Descriptions.Item>
          <Descriptions.Item label="User ID Hệ thống">{user?.userId}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Modal Đổi Mật Khẩu */}
      <Modal
        title="Đổi mật khẩu cá nhân"
        open={isModalOpen}
        onCancel={() => { setIsModalOpen(false); form.resetFields(); }}
        onOk={form.submit}
        confirmLoading={isPending}
        destroyOnHidden
      >
        <Form 
          form={form} 
          layout="vertical" 
          onFinish={handleSubmit}
        >
          <Form.Item
            name="oldPassword"
            label="Mật khẩu hiện tại"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Nhập mật khẩu cũ" />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="Mật khẩu mới"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu mới' },
              { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' }
            ]}
          >
            <Input.Password prefix={<KeyOutlined />} placeholder="Nhập mật khẩu mới" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Xác nhận mật khẩu mới"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: 'Vui lòng xác nhận mật khẩu mới' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<KeyOutlined />} placeholder="Nhập lại mật khẩu mới" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};