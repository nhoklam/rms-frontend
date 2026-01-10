import { Tabs } from 'antd';
import { WeeklyTimesheet } from '../components/WeeklyTimesheet';
import { TimesheetApproval } from '../components/TimesheetApproval';
import { useAuthStore } from '@/stores/useAuthStore';
import { CalendarOutlined, CheckSquareOutlined } from '@ant-design/icons';

export const TimesheetsPage = () => {
  const { user } = useAuthStore();
  
  // Chỉ PM và ADMIN mới thấy tab Duyệt
  const canApprove = user?.roles.includes('ROLE_PM') || user?.roles.includes('ROLE_ADMIN');

  const items = [
    {
        key: 'my-timesheet',
        label: <span><CalendarOutlined /> Chấm công của tôi</span>,
        children: <WeeklyTimesheet />
    }
  ];

  if (canApprove) {
      items.push({
          key: 'approval',
          label: <span><CheckSquareOutlined /> Duyệt Timesheet</span>,
          children: <TimesheetApproval />
      });
  }

  return (
    <div style={{ padding: 24 }}>
       <Tabs defaultActiveKey="my-timesheet" items={items} type="card" />
    </div>
  );
};