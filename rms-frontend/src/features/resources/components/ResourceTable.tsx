// ✅ Sửa: Bỏ 'Space' ra khỏi import
import { Table, Tag, Progress, Button } from 'antd';
import { Link } from 'react-router-dom';
import { UserAddOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
// ✅ Sửa: Thêm từ khóa 'type' vào import
import type { ResourceAvailabilityResponse } from '@/types/resource.types';

interface ResourceTableProps {
  data: ResourceAvailabilityResponse[];
  loading?: boolean;
  onBook: (resource: ResourceAvailabilityResponse) => void;
}

export const ResourceTable = ({ data, loading, onBook }: ResourceTableProps) => {
  const columns: ColumnsType<ResourceAvailabilityResponse> = [
    {
      title: 'Employee Code',
      dataIndex: 'employeeCode',
      key: 'employeeCode',
      width: 120,
    },
    {
      title: 'Name',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 180,
      render: (text: string, record: ResourceAvailabilityResponse) => (
        // Biến tên thành Link
        <Link to={`/resources/${record.employeeId}`} style={{ fontWeight: 500 }}>
          {text}
        </Link>
      ),
    },
    {
      title: 'Name',
      dataIndex: 'fullName',
      key: 'fullName',
      width: 180,
    },
    {
      title: 'Title',
      dataIndex: 'jobTitle',
      key: 'jobTitle',
      width: 150,
    },
    {
      title: 'Level',
      dataIndex: 'levelName',
      key: 'levelName',
      width: 100,
      render: (level: string) => <Tag color="blue">{level}</Tag>,
    },
    {
      title: 'Skills',
      dataIndex: 'skillsList',
      key: 'skillsList',
      ellipsis: true,
      render: (skills: string) => {
        if (!skills) return '-';
        return skills.split(', ').map((skill) => (
          <Tag key={skill} style={{ marginBottom: 4 }}>
            {skill}
          </Tag>
        ));
      },
    },
    {
      title: 'Current Load',
      dataIndex: 'currentLoad',
      key: 'currentLoad',
      width: 100,
      render: (load: number) => `${load}%`,
    },
    {
      title: 'Available Capacity',
      dataIndex: 'availableCapacity',
      key: 'availableCapacity',
      width: 200,
      render: (capacity: number) => (
        <Progress
          percent={capacity}
          status={capacity > 0 ? 'success' : 'exception'}
          size="small"
        />
      ),
    },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<UserAddOutlined />}
          onClick={() => onBook(record)}
          disabled={record.availableCapacity <= 0}
        >
          Book
        </Button>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey="employeeId"
      scroll={{ x: 1200 }}
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showTotal: (total) => `Total ${total} resources`,
      }}
    />
  );
};