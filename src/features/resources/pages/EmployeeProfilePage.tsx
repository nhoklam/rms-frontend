import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Card, Tabs, Form, Input, Select, Button, Table, 
  Rate, Tag, InputNumber, Skeleton, App, Row, Col, 
  Typography 
} from 'antd';
import { 
  SaveOutlined, CheckCircleOutlined, UserOutlined, 
  HistoryOutlined, StarOutlined, EditOutlined,
  SyncOutlined 
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';

import { employeeService } from '../services/employeeService';
import { masterDataService } from '@/features/admin/services/masterDataService';
import { useAuthStore } from '@/stores/useAuthStore';
import type { EmployeeSkillDto, EmployeeHistoryDto } from '@/types/employee.types';

const { Title, Text } = Typography;

export const EmployeeProfilePage = () => {
  const { id } = useParams<{ id: string }>();
  const empId = Number(id);
  const { user } = useAuthStore();
  
  // Xác định quyền hạn
  const isManager = !!(user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN'));
  const isOwner = !!(user?.employeeId === empId);

  if (!empId) return <Skeleton active />;

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ 
            width: 80, height: 80, borderRadius: '50%', background: '#1677ff', 
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, marginRight: 24 
          }}>
            <UserOutlined />
          </div>
          <div>
            <Title level={3} style={{ margin: 0 }}>Hồ sơ nhân sự #{empId}</Title>
            <Text type="secondary">Quản lý thông tin, kỹ năng và lịch sử công tác</Text>
          </div>
        </div>

        <Tabs
          defaultActiveKey="1"
          items={[
            { 
              key: '1', 
              label: <span><UserOutlined />Thông tin chung</span>, 
              children: <GeneralInfoTab empId={empId} isManager={isManager} /> 
            },
            { 
              key: '2', 
              label: <span><StarOutlined />Kỹ năng (Skill Matrix)</span>, 
              children: <SkillsTab empId={empId} isManager={isManager} isOwner={isOwner} /> 
            },
            { 
              key: '3', 
              label: <span><HistoryOutlined />Lịch sử thay đổi</span>, 
              children: <HistoryTab empId={empId} /> 
            },
          ]}
        />
      </Card>
    </div>
  );
};

// ==========================================
// TAB 1: GENERAL INFO (Thông tin chung)
// ==========================================
const GeneralInfoTab = ({ empId, isManager }: { empId: number, isManager: boolean }) => {
    const [form] = Form.useForm();
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const [isEditing, setIsEditing] = useState(false);

    // Fetch Master Data
    const { data: depts } = useQuery({ queryKey: ['departments'], queryFn: masterDataService.getDepartments });
    const { data: titles } = useQuery({ queryKey: ['job-titles'], queryFn: masterDataService.getJobTitles });
    const { data: levels } = useQuery({ queryKey: ['levels'], queryFn: masterDataService.getAllLevels });

    // Filter Active Data
    const activeDepts = depts?.filter((d: any) => d.isActive);
    const activeTitles = titles?.filter((t: any) => t.isActive);
    const activeLevels = levels?.filter((l: any) => l.isActive);

    // Fetch Profile
    const { data: profile, isLoading } = useQuery({
        queryKey: ['employee', empId],
        queryFn: () => employeeService.getProfile(empId),
    });

    const { mutate: update, isPending } = useMutation({
        mutationFn: (values: any) => employeeService.updateProfile(empId, values),
        onSuccess: () => {
            message.success('Cập nhật hồ sơ thành công!');
            setIsEditing(false);
            queryClient.invalidateQueries({ queryKey: ['employee', empId] });
            queryClient.invalidateQueries({ queryKey: ['employee-history', empId] }); 
        },
        onError: (err: any) => message.error(err.response?.data?.message || 'Lỗi cập nhật')
    });

    if (isLoading) return <Skeleton active paragraph={{ rows: 6 }} />;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                {!isEditing && isManager && (
                    <Button type="primary" icon={<EditOutlined />} onClick={() => setIsEditing(true)}>
                        Chỉnh sửa
                    </Button>
                )}
                {isEditing && (
                    <div style={{ display: 'flex', gap: 8 }}>
                        <Button onClick={() => { setIsEditing(false); form.resetFields(); }}>Hủy</Button>
                        <Button type="primary" icon={<SaveOutlined />} loading={isPending} onClick={form.submit}>
                            Lưu thay đổi
                        </Button>
                    </div>
                )}
            </div>

            <Form 
                form={form} 
                layout="vertical" 
                initialValues={profile} 
                onFinish={update}
                disabled={!isEditing}
            >
                <Row gutter={24}>
                    <Col span={12}>
                        <Form.Item label="Mã nhân viên" name="employeeCode">
                            <Input disabled />
                        </Form.Item>
                        <Form.Item label="Họ và tên" name="fullName">
                             <Input disabled={!isManager} />
                        </Form.Item>
                        <Form.Item label="Email" name="email">
                             <Input disabled={!isManager} />
                        </Form.Item>
                        <Form.Item label="Ngày gia nhập" name="joinDate">
                             {/* Chỉ hiển thị text vì DatePicker cần object moment/dayjs, xử lý phức tạp không cần thiết ở view này */}
                             <Input disabled /> 
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item label="Phòng ban" name="departmentId" rules={[{ required: true }]}>
                            <Select options={activeDepts?.map((d: any) => ({ label: d.name, value: d.id }))} />
                        </Form.Item>
                        
                        <Form.Item label="Chức danh (Job Title)" name="jobTitleId" rules={[{ required: true }]}>
                            <Select options={activeTitles?.map((t: any) => ({ label: t.name, value: t.id }))} />
                        </Form.Item>

                        <Form.Item label="Cấp bậc (Level)" name="levelId" rules={[{ required: true }]}>
                            <Select options={activeLevels?.map((l: any) => ({ label: l.name, value: l.id }))} />
                        </Form.Item>

                        <Form.Item label="Mức lương (Chỉ Manager xem)" name="salary">
                             <InputNumber 
                                style={{ width: '100%' }}
                                formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                parser={value => value!.replace(/\$\s?|(,*)/g, '')}
                                disabled={!isManager} 
                             />
                        </Form.Item>

                        <Form.Item label="Trạng thái" name="status">
                            <Select options={[
                                { label: 'Chính thức (Official)', value: 'OFFICIAL' },
                                { label: 'Thử việc (Probation)', value: 'PROBATION' },
                                { label: 'Đã nghỉ việc (Terminated)', value: 'TERMINATED' },
                                { label: 'Nghỉ phép (On Leave)', value: 'ON_LEAVE' }
                            ]} />
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </div>
    );
};

// ==========================================
// TAB 2: SKILL MATRIX (Kỹ năng)
// ==========================================
const SkillsTab = ({ empId, isManager, isOwner }: { empId: number, isManager: boolean, isOwner: boolean }) => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();
    const [newSkillId, setNewSkillId] = useState<number | null>(null);

    // Fetch Data
    const { data: mySkills, isLoading } = useQuery({ 
        queryKey: ['emp-skills', empId], 
        queryFn: () => employeeService.getSkills(empId) 
    });
    
    const { data: allSkills } = useQuery({ 
        queryKey: ['skills'], 
        queryFn: masterDataService.getSkills 
    });

    // Mutations
    const { mutate: upsertSkill } = useMutation({
        mutationFn: (vars: {skillId: number, level: number}) => employeeService.assessSkill(empId, vars),
        onSuccess: () => {
            message.success('Đã cập nhật kỹ năng');
            queryClient.invalidateQueries({ queryKey: ['emp-skills', empId] });
            setNewSkillId(null);
        },
        onError: () => message.error("Lỗi cập nhật kỹ năng")
    });

    const { mutate: verify, isPending: isVerifying, variables: verifyingId } = useMutation({
        mutationFn: (skillId: number) => employeeService.verifySkill(empId, skillId),
        onSuccess: () => {
            message.success('Đã xác thực (Verify) kỹ năng');
            queryClient.invalidateQueries({ queryKey: ['emp-skills', empId] });
        }
    });

    // Lọc ra các skill mà nhân viên chưa có để hiển thị trong dropdown thêm mới
    const availableSkills = allSkills?.filter(
        (s: any) => s.isActive && !mySkills?.some(ms => ms.skillId === s.id)
    );

    const columns = [
        { 
            title: 'Kỹ năng', 
            dataIndex: 'skillName', 
            key: 'skillName',
            width: '30%',
            render: (text: string) => <strong>{text}</strong>
        },
        { 
            title: 'Đánh giá (Level 1-5)', 
            dataIndex: 'level',
            key: 'level',
            render: (level: number, record: EmployeeSkillDto) => (
                <div onClick={(e) => e.stopPropagation()}>
                    <Rate 
                        count={5} 
                        value={level} 
                        // Cho phép sửa nếu là Manager HOẶC là Chính chủ (và chưa bị Verify cứng)
                        disabled={!isManager && (!isOwner || record.isVerified)}
                        onChange={(val) => upsertSkill({ skillId: record.skillId, level: val })}
                        style={{ fontSize: 14 }}
                    />
                </div>
            )
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isVerified',
            key: 'isVerified',
            render: (verified: boolean) => (
                <div onClick={(e) => e.stopPropagation()}>
                    {verified ? (
                        <Tag color="success" icon={<CheckCircleOutlined />}>Verified</Tag>
                    ) : (
                        <Tag color="warning" icon={<SyncOutlined spin />}>Self-Assessed</Tag>
                    )}
                </div>
            )
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: EmployeeSkillDto) => {
                // Chỉ hiện nút Verify nếu chưa verify VÀ người xem là Manager
                if (!record.isVerified && isManager) {
                    return (
                        <div onClick={(e) => e.stopPropagation()}>
                            <Button 
                                size="small" 
                                type="primary" 
                                onClick={() => verify(record.skillId)}
                                loading={isVerifying && verifyingId === record.skillId}
                            >
                                Verify
                            </Button>
                        </div>
                    );
                }
                
                if (record.isVerified) {
                    return (
                        <div style={{ fontSize: 12, color: '#888' }}>
                            {record.verifiedAt ? dayjs(record.verifiedAt).format('DD/MM/YY') : '-'}
                        </div>
                    )
                }
                return null;
            }
        }
    ];

    return (
        <div>
            {/* Thanh thêm kỹ năng mới */}
            {(isOwner || isManager) && (
                <div style={{ marginBottom: 16, padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <Select 
                            showSearch
                            placeholder="Chọn kỹ năng mới để thêm..."
                            style={{ width: 300 }}
                            value={newSkillId}
                            onChange={setNewSkillId}
                            options={availableSkills?.map((s: any) => ({ label: s.name, value: s.id }))}
                            filterOption={(input, option) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                        />
                        <Button 
                            type="primary" 
                            disabled={!newSkillId}
                            // Mặc định level 1 khi thêm mới
                            onClick={() => newSkillId && upsertSkill({ skillId: newSkillId, level: 1 })}
                        >
                            Thêm Kỹ năng
                        </Button>
                    </div>
                </div>
            )}

            <Table 
                dataSource={mySkills || []} 
                columns={columns} 
                rowKey="skillId" 
                loading={isLoading}
                pagination={false}
            />
        </div>
    );
};

// ==========================================
// TAB 3: HISTORY (Lịch sử)
// ==========================================
const HistoryTab = ({ empId }: { empId: number }) => {
    const { data: history, isLoading } = useQuery({ 
        queryKey: ['employee-history', empId], 
        queryFn: () => employeeService.getHistory(empId) 
    });

    const columns = [
        { 
            title: 'Ngày thay đổi', 
            dataIndex: 'effectiveDate', 
            key: 'effectiveDate',
            render: (d: string) => dayjs(d).format('DD/MM/YYYY') 
        },
        { 
            title: 'Loại thay đổi', 
            dataIndex: 'changeType',
            key: 'changeType',
            render: (t: string) => <Tag color="blue">{t}</Tag>
        },
        { 
            title: 'Chi tiết thay đổi', 
            key: 'details',
            render: (_: any, record: EmployeeHistoryDto) => {
                const newValueMap = record.newValue || {};
                const oldValueMap = record.oldValue || {};
                const keys = Object.keys(newValueMap);
                return (
                    <ul style={{ margin: 0, paddingLeft: 16 }}>
                        {keys.map(key => (
                            <li key={key}>
                                <strong>{key}: </strong> 
                                <Text delete type="secondary">{String(oldValueMap[key] ?? 'null')}</Text> 
                                {' -> '}
                                <Text type="success">{String(newValueMap[key])}</Text>
                            </li>
                        ))}
                    </ul>
                );
            }
        },
        { title: 'Người thực hiện', dataIndex: 'changedBy', key: 'changedBy' },
    ];

    return (
        <Table 
            dataSource={history || []} 
            columns={columns} 
            rowKey="id" 
            loading={isLoading}
            locale={{ emptyText: 'Chưa có lịch sử thay đổi nào.' }}
        />
    );
};