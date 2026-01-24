import { Table, Button, Tag, Space, Popconfirm, App, Tooltip, List } from 'antd';
import { CheckOutlined, CloseOutlined, EyeOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timesheetService } from '../services/timesheetService';
import { formatDate } from '@/utils/formatDate';
import type { TimesheetResponse } from '@/types/timesheet.types';

export const TimesheetApproval = () => {
    const { message } = App.useApp();
    const queryClient = useQueryClient();

    const { data: list, isLoading } = useQuery({
        queryKey: ['timesheets-approval'],
        queryFn: timesheetService.getPendingApprovals,
    });

    const { mutate: approve, isPending: isApproving } = useMutation({
        mutationFn: timesheetService.approve,
        onSuccess: () => {
            message.success('Đã duyệt Timesheet');
            queryClient.invalidateQueries({ queryKey: ['timesheets-approval'] });
        },
        onError: () => message.error('Lỗi khi duyệt')
    });

    const { mutate: reject, isPending: isRejecting } = useMutation({
        mutationFn: timesheetService.reject,
        onSuccess: () => {
            message.success('Đã từ chối Timesheet');
            queryClient.invalidateQueries({ queryKey: ['timesheets-approval'] });
        },
        onError: () => message.error('Lỗi khi từ chối')
    });

    const columns = [
        {
            title: 'Nhân viên',
            dataIndex: 'employeeName',
            key: 'employeeName',
            render: (text: string) => <strong>{text}</strong>
        },
        {
            title: 'Kỳ làm việc',
            key: 'period',
            render: (_: any, r: TimesheetResponse) => (
                <span>{formatDate.toDisplay(r.periodStart)} - {formatDate.toDisplay(r.periodEnd)}</span>
            )
        },
        {
            title: 'Tổng giờ',
            dataIndex: 'totalHours',
            key: 'totalHours',
            render: (h: number) => <Tag color="blue">{h}h</Tag>
        },
        {
            title: 'Chi tiết',
            key: 'details',
            render: (_: any, r: TimesheetResponse) => (
                <Tooltip title={
                    <List
                        size="small"
                        dataSource={r.details}
                        renderItem={item => (
                            <List.Item style={{color:'white'}}>
                                {item.projectName}: {item.hours}h ({formatDate.toDisplay(item.workDate)})
                            </List.Item>
                        )}
                    />
                }>
                    <Button type="text" icon={<EyeOutlined />}>Xem log</Button>
                </Tooltip>
            )
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, r: TimesheetResponse) => (
                <Space>
                    <Popconfirm title="Duyệt timesheet này?" onConfirm={() => approve(r.id)}>
                        <Button type="primary" size="small" icon={<CheckOutlined />} loading={isApproving}>Duyệt</Button>
                    </Popconfirm>
                    <Popconfirm title="Từ chối timesheet này?" onConfirm={() => reject(r.id)} okType="danger">
                        <Button type="default" danger size="small" icon={<CloseOutlined />} loading={isRejecting}>Từ chối</Button>
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <Table 
            dataSource={list || []} 
            columns={columns} 
            rowKey="id" 
            loading={isLoading}
            locale={{ emptyText: 'Không có Timesheet nào cần duyệt' }}
        />
    );
};