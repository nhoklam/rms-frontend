import { useState } from 'react';
import { Card, Table, Form, Input, Select, Button, Slider, Tag, Progress, Row, Col } from 'antd';
import { SearchOutlined, ReloadOutlined, UserAddOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import { resourceService, type ResourceSearchRequest, type ResourceAvailability } from '../services/resourceService';
import { masterDataService } from '@/features/admin/services/masterDataService';
import { useAuthStore } from '@/stores/useAuthStore';
import { CreateEmployeeModal } from '../components/CreateEmployeeModal';

export const ResourceSearchPage = () => {
  const [form] = Form.useForm();
  
  // 1. STATE: Khởi tạo rỗng để load tất cả ban đầu
  const [searchParams, setSearchParams] = useState<ResourceSearchRequest>({});
  
  // State cho Modal tạo mới
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Lấy thông tin user để check quyền
  const { user } = useAuthStore();
  // Chỉ RM hoặc Admin mới được phép tạo nhân viên
  const canCreate = user?.roles.includes('ROLE_ADMIN') || user?.roles.includes('ROLE_RM');

  // 2. Fetch Skills cho Dropdown
  const { data: skills } = useQuery({ 
    queryKey: ['skills'], 
    queryFn: masterDataService.getSkills 
  });

  // 3. Fetch Resources (Tự động chạy lại khi searchParams thay đổi)
  const { data: resources, isLoading } = useQuery({
    queryKey: ['resources-search', searchParams],
    queryFn: () => resourceService.search(searchParams),
  });

  // 4. Xử lý Search
  const handleSearch = (values: any) => {
    setSearchParams({
      jobTitle: values.jobTitle,
      skillIds: values.skillIds,
      minCapacity: values.minCapacity,
    });
  };

  // 5. Xử lý Reset
  const handleReset = () => {
    form.resetFields();
    setSearchParams({}); // Reset về rỗng để load lại toàn bộ
  };

  // 6. Cấu hình cột bảng
  const columns = [
    {
      title: 'Nhân viên',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text: string, record: ResourceAvailability) => (
        <div>
          <Link to={`/resources/${record.employeeId}`} style={{ fontWeight: 'bold' }}>{text}</Link>
          <div style={{ fontSize: 12, color: '#888' }}>{record.employeeCode}</div>
        </div>
      )
    },
    { title: 'Chức danh', dataIndex: 'jobTitle', key: 'jobTitle' },
    { title: 'Level', dataIndex: 'levelName', key: 'levelName' },
    { 
      title: 'Kỹ năng', 
      dataIndex: 'skillsList', 
      key: 'skillsList',
      render: (skillsList: string) => (
        <>
          {skillsList ? skillsList.split(',').map(s => <Tag key={s}>{s.trim()}</Tag>) : '-'}
        </>
      )
    },
    {
      title: '% Khả dụng',
      dataIndex: 'availableCapacity',
      key: 'availableCapacity',
      render: (val: number) => {
        const color = val > 50 ? 'green' : val > 0 ? 'orange' : 'red';
        return <Progress percent={val} steps={5} strokeColor={color} size="small" />;
      }
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: ResourceAvailability) => (
        // Chỉ hiện nút Book nếu còn trống
        record.availableCapacity > 0 && (
            <Button type="primary" size="small">Book</Button>
        )
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card style={{ marginBottom: 24 }}>
        
        {/* Header chứa nút Tạo mới */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>Bộ lọc tìm kiếm nguồn lực</h3>
            {canCreate && (
                <Button type="primary" icon={<UserAddOutlined />} onClick={() => setIsCreateModalOpen(true)}>
                    Thêm Nhân sự mới
                </Button>
            )}
        </div>

        <Form form={form} layout="vertical" onFinish={handleSearch}>
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item name="jobTitle" label="Chức danh / Tên">
                <Input placeholder="Tìm theo tên hoặc chức danh..." allowClear />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="skillIds" label="Kỹ năng yêu cầu">
                <Select 
                  mode="multiple" 
                  placeholder="Chọn kỹ năng" 
                  options={skills?.map(s => ({ label: s.name, value: s.id }))}
                  allowClear
                  maxTagCount="responsive"
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="minCapacity" label="Công suất trống tối thiểu (%)">
                <Slider marks={{ 0: '0%', 50: '50%', 100: '100%' }} step={10} />
              </Form.Item>
            </Col>
            <Col span={4} style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 24 }}>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />} style={{ marginRight: 8 }}>
                Tìm
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                Xóa
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      <Table 
        dataSource={resources || []} 
        columns={columns} 
        rowKey="employeeId" 
        loading={isLoading} 
      />

      {/* Modal Tạo Nhân viên mới */}
      <CreateEmployeeModal 
        open={isCreateModalOpen} 
        onCancel={() => setIsCreateModalOpen(false)} 
      />
    </div>
  );
};