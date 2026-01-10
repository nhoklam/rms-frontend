import { useState } from 'react';
import { Card, Table, Tag, Button, Tooltip } from 'antd';
import { DollarOutlined } from '@ant-design/icons';
import { useProjects } from '../hooks/useProjects';
import { ProjectStatus } from '@/types/enums';
import { RateCardManager } from '../components/RateCardManager';
import { useAuthStore } from '@/stores/useAuthStore';

export const ProjectsPage = () => {
  const { data: projects, isLoading } = useProjects();
  const { user } = useAuthStore();
  
  // State để điều khiển Modal Rate Card
  const [selectedProject, setSelectedProject] = useState<{id: number, code: string} | null>(null);

  // Chỉ PM hoặc Admin mới được xem/sửa Rate Card
  const canManageRates = user?.roles.includes('ROLE_PM') || user?.roles.includes('ROLE_ADMIN');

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
    {
      title: 'Action',
      key: 'action',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: any) => (
        canManageRates && (
          <Tooltip title="Quản lý Rate Card (Đơn giá)">
            <Button 
              icon={<DollarOutlined />} 
              size="small"
              onClick={() => setSelectedProject({ id: record.id, code: record.code })}
            >
              Rates
            </Button>
          </Tooltip>
        )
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

      {/* Modal Quản lý Rate Card */}
      {selectedProject && (
        <RateCardManager 
          projectId={selectedProject.id}
          projectCode={selectedProject.code}
          open={!!selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
};