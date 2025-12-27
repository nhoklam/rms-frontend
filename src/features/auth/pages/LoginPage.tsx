import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuthStore } from '@/stores/useAuthStore';
// ✅ Sửa: Thêm từ khóa 'type' vào đây
import type { LoginRequest } from '@/types/auth.types'; 

export const LoginPage = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const { mutate: login, isPending } = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      setAuth(data.accessToken, data);
      message.success('Login successful!');
      navigate('/');
    },
  });

return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
      <Card style={{ width: 400 }}>
        <Typography.Title level={2} style={{ textAlign: 'center', marginBottom: 24 }}>RMS Login</Typography.Title>
        <Form onFinish={(values: LoginRequest) => login(values)} layout="vertical" size="large">
          <Form.Item name="username" rules={[{ required: true, message: 'Required!' }]}>
            {/* Thêm autoComplete */}
            <Input prefix={<UserOutlined />} placeholder="Username" autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: 'Required!' }]}>
            {/* Thêm autoComplete */}
            <Input.Password prefix={<LockOutlined />} placeholder="Password" autoComplete="current-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isPending} block>Log in</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};