import { Form, Input, Button, Card, Typography, message, Space, Divider, Tag } from 'antd';
import { UserOutlined, LockOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuthStore } from '@/stores/useAuthStore';
import type { LoginRequest } from '@/types/auth.types'; 

// 1. Định nghĩa danh sách tài khoản test
const TEST_ACCOUNTS = [
  { label: 'Admin', username: 'admin', color: 'red' },
  { label: 'Nhoklam', username: 'nhoklam271', color: 'blue' },
  { label: 'RM User', username: 'rm_user', color: 'green' },
  { label: 'PM User', username: 'pm_user', color: 'orange' },
];

const DEFAULT_PASS = '123456';

export const LoginPage = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  
  // 2. Khởi tạo form instance để điều khiển form
  const [form] = Form.useForm(); 

  const { mutate: login, isPending } = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      setAuth(data.accessToken, data);
      message.success('Login successful!');
      navigate('/');
    },
    onError: () => { // Xóa chữ 'err' ở đây
  message.error('Login failed');
}
  });

  // 3. Hàm xử lý khi chọn tài khoản nhanh
  const handleQuickLogin = (username: string) => {
    form.setFieldsValue({
      username: username,
      password: DEFAULT_PASS,
    });
    // Tự động submit luôn nếu muốn (bỏ comment dòng dưới)
    // form.submit(); 
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
      <Card style={{ width: 400 }}>
        <Typography.Title level={2} style={{ textAlign: 'center', marginBottom: 24 }}>RMS Login</Typography.Title>
        
        {/* 4. Gắn prop form={form} vào đây */}
        <Form 
            form={form} 
            onFinish={(values: LoginRequest) => login(values)} 
            layout="vertical" 
            size="large"
        >
          <Form.Item name="username" rules={[{ required: true, message: 'Required!' }]}>
            <Input prefix={<UserOutlined />} placeholder="Username" autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: 'Required!' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Password" autoComplete="current-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isPending} block>Log in</Button>
          </Form.Item>
        </Form>

        {/* 5. Khu vực chọn nhanh (Chỉ nên hiện ở môi trường DEV) */}
        {import.meta.env.DEV && (
            <>
                <Divider plain style={{fontSize: '12px', color: '#999'}}>
                    <ThunderboltOutlined /> Fast Login (Dev Only)
                </Divider>
                <Space wrap style={{ justifyContent: 'center', width: '100%' }}>
                    {TEST_ACCOUNTS.map((acc) => (
                        <Tag 
                            key={acc.username} 
                            color={acc.color} 
                            style={{ cursor: 'pointer', marginBottom: 8 }}
                            onClick={() => handleQuickLogin(acc.username)}
                        >
                            {acc.label}
                        </Tag>
                    ))}
                </Space>
            </>
        )}

      </Card>
    </div>
  );
};