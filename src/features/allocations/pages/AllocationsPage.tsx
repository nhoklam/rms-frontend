import { Card, Table, Button, Empty } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

export const AllocationsPage = () => {
  // TODO: Cần bổ sung API get all allocations ở Backend và Hook tương ứng
  // Hiện tại hiển thị bảng trống hoặc dữ liệu mẫu
  
  const columns = [
    { title: 'Project', dataIndex: 'projectName', key: 'projectName' },
    { title: 'Employee', dataIndex: 'employeeName', key: 'employeeName' },
    { title: 'Role', dataIndex: 'role', key: 'role' },
    { title: 'Effort', dataIndex: 'effort', key: 'effort' },
    { title: 'Start Date', dataIndex: 'startDate', key: 'startDate' },
    { title: 'End Date', dataIndex: 'endDate', key: 'endDate' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card 
        title="Allocations Management" 
        extra={<Button type="primary" icon={<PlusOutlined />}>New Allocation</Button>}
      >
        <Table
          columns={columns}
          dataSource={[]} 
          locale={{ emptyText: <Empty description="No allocations found (Need Backend API)" /> }}
        />
      </Card>
    </div>
  );
};