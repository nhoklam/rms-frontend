import { Tabs, Card } from 'antd';
import { CalendarOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { WeeklyTimesheet } from '../components/WeeklyTimesheet';
import { TimesheetApproval } from '../components/TimesheetApproval'; // Import Component duyệt
import { useAuthStore } from '@/stores/useAuthStore';

export const TimesheetsPage = () => {
  const { user } = useAuthStore();

  // Kiểm tra quyền PM hoặc Admin
  const canApprove = user?.roles.includes('ROLE_PM') || user?.roles.includes('ROLE_ADMIN');

  // Định nghĩa các Tabs
  const items = [
    {
        key: 'my-timesheet',
        label: <span><CalendarOutlined /> Chấm công của tôi</span>,
        children: <WeeklyTimesheet />
    }
  ];

  // Nếu là PM, thêm tab Duyệt
  if (canApprove) {
      items.push({
          key: 'approvals',
          label: <span><CheckSquareOutlined /> Phê duyệt (Approvals)</span>,
          children: <TimesheetApproval />
      });
  }

return (
    <div style={{ padding: 24 }}>
       <Card variant="borderless"> {/* [FIX] */}
           <div style={{ marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>Quản lý Thời gian & Phê duyệt</h2>
           </div>
           <Tabs defaultActiveKey="my-timesheet" items={items} type="card" />
       </Card>
    </div>
  );
};