import { Card, Button, Statistic, App, Tag } from 'antd';
import { LoginOutlined, LogoutOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { attendanceService, type AttendanceLog } from '../services/attendanceService';
import { useAuthStore } from '@/stores/useAuthStore';

export const AttendanceWidget = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const { data: log, isLoading } = useQuery({
    queryKey: ['attendance-today', user?.employeeId], 
    queryFn: attendanceService.getToday,
    retry: false,
    refetchOnWindowFocus: true,
    enabled: !!user?.employeeId
  });

  const checkInMut = useMutation({
    mutationFn: attendanceService.checkIn,
    onSuccess: (newLog: AttendanceLog) => {
      message.success('Check-in thành công!');
      queryClient.setQueryData(['attendance-today', user?.employeeId], newLog);
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi Check-in')
  });

  const checkOutMut = useMutation({
    mutationFn: attendanceService.checkOut,
    onSuccess: (updatedLog: AttendanceLog) => {
      message.success('Check-out thành công!');
      queryClient.setQueryData(['attendance-today', user?.employeeId], updatedLog);
    },
    onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi Check-out')
  });

  if (isLoading) return <Card loading variant="borderless" />;

  const renderActions = () => {
    if (!log) {
      return (
        <Button 
          type="primary" 
          size="large" 
          icon={<LoginOutlined />} 
          onClick={() => checkInMut.mutate()} 
          loading={checkInMut.isPending} 
          block
          style={{ height: 50, fontSize: 16 }}
        >
          CHECK-IN
        </Button>
      );
    }

    if (!log.checkOutTime) {
      return (
        <div style={{ animation: 'fadeIn 0.5s' }}>
          <Tag color="green" style={{ marginBottom: 16, padding: '8px 16px', fontSize: 14, width: '100%', textAlign: 'center' }}>
             <ClockCircleOutlined /> Đã vào: <strong>{dayjs(log.checkInTime).format('HH:mm')}</strong>
          </Tag>
          <Button 
            danger 
            size="large" 
            icon={<LogoutOutlined />} 
            onClick={() => checkOutMut.mutate()} 
            loading={checkOutMut.isPending} 
            block
            style={{ height: 50, fontSize: 16 }}
          >
            CHECK-OUT
          </Button>
        </div>
      );
    }

    return (
      <div style={{ marginTop: 10, textAlign: 'center', animation: 'fadeIn 0.5s' }}>
         <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 12 }} />
         <div>
            <Tag color="blue" style={{ fontSize: 16, padding: '6px 20px', marginBottom: 8 }}>
                Tổng: {log.totalHours} giờ
            </Tag>
         </div>
      </div>
    );
  };

  return (
    <Card 
      title="🕒 Điểm danh hôm nay" 
      variant="borderless" 
      style={{ height: '100%', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
    >
      <div style={{ textAlign: 'center' }}>
        <Statistic 
            value={dayjs().format('HH:mm')} 
            prefix={<ClockCircleOutlined />} 
            // [FIX] valueStyle -> styles.content
            styles={{ content: { fontSize: 32, fontWeight: 'bold', color: '#1890ff' } }}
            style={{ marginBottom: 24 }}
        />
        {renderActions()}
      </div>
    </Card>
  );
};