import { useState } from 'react';
import { Badge, Popover, Avatar, Typography, Button, Empty, Spin, theme, List } from 'antd'; // Vẫn dùng List, warning này không ảnh hưởng functionality
import { 
  BellOutlined, CheckCircleOutlined, InfoCircleOutlined, 
  WarningOutlined, CloseCircleOutlined, CheckOutlined 
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { notificationService, type NotificationItem } from '@/features/notifications/services/notificationService';

dayjs.extend(relativeTime);

const { Text } = Typography;

export const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const { token } = theme.useToken();
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.getMyNotifications,
    refetchInterval: 30000, 
    retry: false // Không retry nếu lỗi 500 để tránh spam log
  });

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  const readMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });
  
  const readAllMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });

  const handleItemClick = (item: NotificationItem) => {
    if (!item.isRead) {
        readMutation.mutate(item.id);
    }
  };

  const getIcon = (type: string) => {
      switch(type) {
          case 'SUCCESS': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
          case 'WARNING': return <WarningOutlined style={{ color: '#faad14' }} />;
          case 'ERROR': return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
          default: return <InfoCircleOutlined style={{ color: '#1890ff' }} />;
      }
  };

  const content = (
    <div style={{ width: 360 }}>
      <div style={{ 
          padding: '8px 16px', 
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center'
      }}>
          <Text strong>Thông báo</Text>
          {unreadCount > 0 && (
              <Button 
                type="link" 
                size="small" 
                icon={<CheckOutlined />} 
                onClick={() => readAllMutation.mutate()}
                loading={readAllMutation.isPending}
              >
                  Đọc tất cả
              </Button>
          )}
      </div>
      
      <div style={{ maxHeight: 400, overflowY: 'auto' }}>
        {isLoading && <div style={{ textAlign: 'center', padding: 20 }}><Spin /></div>}
        
        {!isLoading && notifications?.length === 0 && (
            <Empty description="Không có thông báo" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}

        <List
            itemLayout="horizontal"
            dataSource={notifications || []}
            renderItem={(item) => (
            <List.Item 
                style={{ 
                    cursor: 'pointer',
                    padding: '12px 16px',
                    backgroundColor: item.isRead ? 'transparent' : token.colorPrimaryBg,
                    transition: 'all 0.3s'
                }}
                onClick={() => handleItemClick(item)}
            >
                <List.Item.Meta
                avatar={<Avatar style={{ backgroundColor: 'transparent' }} icon={getIcon(item.type)} />}
                title={
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text strong={!item.isRead} style={{ fontSize: 13, marginRight: 8 }}>{item.title}</Text>
                        {!item.isRead && <Badge status="processing" />}
                    </div>
                }
                description={
                    <div>
                        <div style={{ fontSize: 12, color: token.colorTextSecondary }}>{item.message}</div>
                        <div style={{ fontSize: 10, color: token.colorTextTertiary, marginTop: 4 }}>
                            {dayjs(item.createdAt).fromNow()}
                        </div>
                    </div>
                }
                />
            </List.Item>
            )}
        />
      </div>
    </div>
  );

    return (
    <Popover 
        content={content} 
        trigger="click" 
        open={open} 
        onOpenChange={setOpen}
        placement="bottomRight"
        arrow={false}
        // [FIX] Use overlayInnerStyle to resolve TypeScript error. 
        // Ignore the deprecation warning in the console for now, as it ensures type safety.
        overlayInnerStyle={{ padding: 0 }}
    >
      <div style={{ cursor: 'pointer', padding: '0 12px', display: 'flex', alignItems: 'center' }}>
        <Badge count={unreadCount} overflowCount={9} size="small" offset={[2, -2]}>
          <BellOutlined style={{ fontSize: 20, color: token.colorText || 'rgba(0, 0, 0, 0.88)' }} />
        </Badge>
      </div>
    </Popover>
  ); 
};