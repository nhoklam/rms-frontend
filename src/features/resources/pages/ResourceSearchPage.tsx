import { useState } from 'react';
import { 
  Card, Table, Form, Input, Select, Slider, Button, 
  Row, Col, Tag, Progress, Space, Typography, Tooltip 
} from 'antd';
import { SearchOutlined, UserAddOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { resourceService, type ResourceSearchRequest, type ResourceAvailability } from '../services/resourceService';
import { useAuthStore } from '@/stores/useAuthStore';

// [1] Import Modal Booking (đã có)
import { AllocationModal } from '@/features/allocations/components/AllocationModal';
// [2] Import Modal Tạo nhân viên (Cần import thêm cái này)
import { CreateEmployeeModal } from '../components/CreateEmployeeModal';

const { Title } = Typography;

export const ResourceSearchPage = () => {
  const [form] = Form.useForm();
  const { user } = useAuthStore();
  
  // State lưu filter hiện tại
  const [searchFilter, setSearchFilter] = useState<ResourceSearchRequest>({});

  // State cho Modal Booking
  const [selectedResource, setSelectedResource] = useState<ResourceAvailability | null>(null);
  const [isAllocationModalOpen, setIsAllocationModalOpen] = useState(false);

  // [3] State cho Modal Tạo nhân viên mới
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // 1. Fetch danh sách Skills để nạp vào Select Box
  const { data: skills } = useQuery({
    queryKey: ['skills-master'],
    queryFn: resourceService.getAllSkills,
    staleTime: 5 * 60 * 1000, // Cache 5 phút
  });

  // 2. Fetch danh sách Resource dựa trên Filter
  const { data: resources, isLoading, refetch } = useQuery({
    queryKey: ['resources-search', searchFilter], 
    queryFn: () => resourceService.search(searchFilter),
  });

  // Xử lý khi bấm nút Tìm kiếm
  const handleSearch = (values: any) => {
    const filter: ResourceSearchRequest = {
      jobTitle: values.jobTitle,
      skillIds: values.skillIds,
      minCapacity: values.minCapacity,
    };
    setSearchFilter(filter);
  };

  // Reset filter
  const handleReset = () => {
    form.resetFields();
    setSearchFilter({});
  };

  // [4] Kiểm tra quyền (RM hoặc Admin được tạo mới)
  const canCreate = user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN');

  const columns = [
    {
      title: 'Nhân viên',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text: string, r: ResourceAvailability) => (
        <Space direction="vertical" size={0}>
          {/* Link sang trang chi tiết để cập nhật thông tin/kỹ năng */}
          <Typography.Link href={`/resources/${r.employeeId}`} strong>
             {text}
          </Typography.Link>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>{r.employeeCode}</Typography.Text>
        </Space>
      )
    },
    {
      title: 'Vị trí & Cấp bậc',
      key: 'role',
      render: (_: any, r: ResourceAvailability) => (
        <Space direction="vertical" size={0}>
          <Tag color="blue">{r.jobTitle}</Tag>
          <div style={{ marginTop: 4 }}>Level: <b>{r.levelName}</b></div>
        </Space>
      )
    },
    {
      title: 'Kỹ năng (Skills)',
      dataIndex: 'skillsList',
      key: 'skills',
      render: (skills: string) => (
        <div style={{ maxWidth: 250 }}>
          {skills ? skills.split(',').map(s => (
            <Tag key={s} style={{ marginBottom: 4 }}>{s.trim()}</Tag>
          )) : <span style={{color: '#ccc'}}>Chưa cập nhật</span>}
        </div>
      )
    },
    {
      title: 'Độ sẵn sàng (Availability)',
      dataIndex: 'availableCapacity',
      key: 'capacity',
      width: 200,
      render: (val: number) => {
        let color = '#52c41a'; // Xanh lá
        if (val < 50) color = '#faad14'; // Vàng
        if (val === 0) color = '#ff4d4f'; // Đỏ
        
        return (
          <Tooltip title={`Còn trống ${val}%`}>
            <Progress percent={val} strokeColor={color} format={p => `${p}%`} />
          </Tooltip>
        );
      }
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, r: ResourceAvailability) => (
        <Button 
          type="primary" 
          size="small" 
          icon={<UserAddOutlined />}
          disabled={r.availableCapacity <= 0} 
          onClick={() => {
             setSelectedResource(r);
             setIsAllocationModalOpen(true);
          }}
        >
          Book
        </Button>
      )
    }
  ];

  // Check quyền truy cập trang
  if (!user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN' || r === 'ROLE_PM')) {
      return <Card>Bạn không có quyền truy cập trang này.</Card>;
  }

  return (
    <div style={{ padding: 24 }}>
      <Card bordered={false} style={{ marginBottom: 24 }}>
        {/* Header với nút Tạo mới */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Title level={4} style={{ margin: 0 }}>Tìm kiếm nguồn lực (Resource Search)</Title>
            
            {/* [5] Nút Tạo nhân viên chỉ hiện với quyền RM/Admin */}
            {canCreate && (
                <Button 
                    type="primary" 
                    icon={<UserAddOutlined />} 
                    onClick={() => setIsCreateModalOpen(true)}
                >
                    Tạo hồ sơ nhân sự
                </Button>
            )}
        </div>

        <Form 
          form={form} 
          layout="vertical" 
          onFinish={handleSearch}
          initialValues={{ minCapacity: 0 }}
        >
          <Row gutter={24}>
            <Col span={6}>
              <Form.Item name="jobTitle" label="Chức danh (Job Title)">
                <Input placeholder="VD: Java Developer..." allowClear />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="skillIds" label="Kỹ năng (Skills)">
                <Select 
                  mode="multiple" 
                  placeholder="Chọn kỹ năng..." 
                  allowClear
                  options={skills?.map(s => ({ label: s.name, value: s.id }))}
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="minCapacity" label="Capacity tối thiểu (%)">
                <Slider marks={{ 0: '0%', 50: '50%', 100: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={4} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
              <Space>
                <Button onClick={handleReset}>Xóa lọc</Button>
                <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                  Tìm kiếm
                </Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>

      <Card bordered={false} styles={{ body: { padding: 0 } }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between' }}>
            <span>Kết quả: <b>{resources?.length || 0}</b> nhân sự</span>
            <Button icon={<ReloadOutlined />} onClick={() => refetch()} size="small">Làm mới</Button>
        </div>
        <Table
          rowKey="employeeId"
          columns={columns}
          dataSource={resources || []}
          loading={isLoading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Modal Booking */}
      <AllocationModal 
        open={isAllocationModalOpen}
        resource={selectedResource}
        onClose={() => setIsAllocationModalOpen(false)}
        onSuccess={() => {
            refetch(); // Refresh lại bảng sau khi book thành công
        }}
      />

      {/* [6] Modal Tạo nhân viên mới */}
      <CreateEmployeeModal 
        open={isCreateModalOpen}
        onCancel={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};