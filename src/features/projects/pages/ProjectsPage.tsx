import { Card, Table, Tag } from 'antd';
import { useProjects } from '../hooks/useProjects';
import { ProjectStatus } from '@/types/enums';

export const ProjectsPage = () => {
  const { data: projects, isLoading } = useProjects();

  const columns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 100,
      render: (text: string) => <strong>{text}</strong>,
    },
    {
      title: 'Project Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      render: (client: string) => client || '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === ProjectStatus.ACTIVE ? 'green' : 'default'}>
          {status}
        </Tag>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="Projects Management">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={projects || []}
          loading={isLoading}
        />
      </Card>
    </div>
  );
};