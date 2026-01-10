import { useState } from 'react';
import { Card, Table, Form, Input, Select, Button, Slider, Tag, Progress, Row, Col } from 'antd';
import { SearchOutlined, ReloadOutlined, UserAddOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { resourceService, type ResourceSearchRequest, type ResourceAvailability } from '../services/resourceService';
import { masterDataService } from '@/features/admin/services/masterDataService';
import { useAuthStore } from '@/stores/useAuthStore';
import { CreateEmployeeModal } from '../components/CreateEmployeeModal';
// [FIX] Import AllocationModal
import { AllocationModal } from '@/features/allocations/components/AllocationModal';

export const ResourceSearchPage = () => {
  const [form] = Form.useForm();
  
  // 1. STATE
  const [searchParams, setSearchParams] = useState<ResourceSearchRequest>({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // [FIX] State cho Allocation Modal
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<ResourceAvailability | null>(null);

  const { user } = useAuthStore();
  const canCreate = user?.roles.includes('ROLE_ADMIN') || user?.roles.includes('ROLE_RM');

  // 2. Fetch Skills
  const { data: skills } = useQuery({ 
    queryKey: ['skills'], 
    queryFn: masterDataService.getSkills 
  });

  // 3. Fetch Resources (Thêm refetch để reload lại sau khi book xong)
  const { data: resources, isLoading, refetch } = useQuery({
    queryKey: ['resources-search', searchParams],
    queryFn: () => resourceService.search(searchParams),
  });

  const handleSearch = (values: any) => {
    setSearchParams({
      jobTitle: values.jobTitle,
      skillIds: values.skillIds,
      minCapacity: values.minCapacity,
    });
  };

  const handleReset = () => {
    form.resetFields();
    setSearchParams({});
  };

  // [FIX] Hàm xử lý khi bấm nút Book
  const handleBook = (resource: ResourceAvailability) => {
    setSelectedResource(resource);
    setIsAllocationModalOpen(true);
  };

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
        // [FIX] Gắn sự kiện onClick vào nút Book
        record.availableCapacity > 0 && (
            <Button 
                type="primary" 
                size="small" 
                onClick={() => handleBook(record)}
            >
                Book
            </Button>
        )
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card style={{ marginBottom: 24 }}>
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

      {/* [FIX] Modal Allocation (Booking) */}
      {selectedResource && (
        <AllocationModal
            open={isAllocationModalOpen}
            resource={selectedResource}
            onClose={() => setIsAllocationModalOpen(false)}
            onSuccess={() => {
                setIsAllocationModalOpen(false);
                refetch(); // Load lại bảng để cập nhật Capacity mới
            }}
        />
      )}
    </div>
  );
};