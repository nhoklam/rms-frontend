import { useState } from 'react';
import { Card, Table, Tag, Modal, Button, Typography, Space } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { adminService, type AuditLog } from '../services/adminService';
import dayjs from 'dayjs';

const { Text } = Typography;

export const AuditLogPage = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch dữ liệu từ API
  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs', page, pageSize],
    queryFn: () => adminService.getAuditLogs(page - 1, pageSize), // Backend page index từ 0
  });

  // Cấu hình cột cho bảng
  const columns = [
    { 
      title: 'Time', 
      dataIndex: 'changedAt', 
      width: 180,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY HH:mm:ss')
    },
    { 
      title: 'Action', 
      dataIndex: 'action', 
      width: 100,
      render: (action: string) => {
        let color = 'default';
        if (action === 'CREATE') color = 'green';
        if (action === 'UPDATE') color = 'blue';
        if (action === 'DELETE') color = 'red';
        return <Tag color={color}>{action}</Tag>;
      }
    },
    { 
      title: 'Entity', 
      dataIndex: 'entityName',
      width: 150,
      render: (name: string, record: AuditLog) => (
        <Space>
          <Text strong>{name}</Text>
          <Text type="secondary">#{record.entityId}</Text>
        </Space>
      )
    },
    { title: 'User ID', dataIndex: 'changedBy', width: 100 },
    { 
      title: 'Changes', 
      key: 'details',
      render: (_: any, record: AuditLog) => (
        <Button 
          type="link" 
          icon={<EyeOutlined />} 
          onClick={() => {
            setSelectedLog(record);
            setIsModalOpen(true);
          }}
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="System Audit Logs (Nhật ký hệ thống)">
        <Table 
          rowKey="id"
          dataSource={data?.content || []} 
          columns={columns} 
          loading={isLoading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: data?.totalElements || 0,
            onChange: (p, ps) => {
              setPage(p);
              setPageSize(ps);
            }
          }}
        />
      </Card>

      {/* Modal hiển thị chi tiết JSON */}
      <Modal 
        title={`Chi tiết Log #${selectedLog?.id} - ${selectedLog?.action} ${selectedLog?.entityName}`} 
        open={isModalOpen} 
        onCancel={() => setIsModalOpen(false)}
        footer={[<Button key="close" onClick={() => setIsModalOpen(false)}>Đóng</Button>]}
        width={900}
      >
        <div style={{ display: 'flex', gap: 20 }}>
          {/* Cột Dữ liệu Cũ */}
          <div style={{ flex: 1 }}>
            <Text strong type="secondary">Dữ liệu Cũ (Old Value):</Text>
            <div style={{ 
              marginTop: 8, 
              padding: 12, 
              background: '#f5f5f5', 
              borderRadius: 6, 
              height: '400px', 
              overflow: 'auto',
              border: '1px solid #d9d9d9'
            }}>
              <pre style={{ margin: 0, fontSize: 12 }}>
                {selectedLog?.oldValue ? JSON.stringify(selectedLog.oldValue, null, 2) : <Text type="secondary">N/A (Create Action)</Text>}
              </pre>
            </div>
          </div>

          {/* Cột Dữ liệu Mới */}
          <div style={{ flex: 1 }}>
            <Text strong type="success">Dữ liệu Mới (New Value):</Text>
            <div style={{ 
              marginTop: 8, 
              padding: 12, 
              background: '#f6ffed', 
              borderRadius: 6, 
              height: '400px', 
              overflow: 'auto',
              border: '1px solid #b7eb8f'
            }}>
              <pre style={{ margin: 0, fontSize: 12 }}>
                {JSON.stringify(selectedLog?.newValue, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};