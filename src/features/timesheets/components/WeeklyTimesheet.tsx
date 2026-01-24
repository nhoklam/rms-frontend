import { useState, useEffect } from 'react';
import { Card, DatePicker, Table, InputNumber, Button, Space, App, Alert, Tag, Typography } from 'antd';
import { SendOutlined, CalendarOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { allocationService } from '@/features/allocations/services/allocationService';
import { timesheetService } from '../services/timesheetService';
// [MỚI] Import Attendance Service để lấy dữ liệu check-in
import { attendanceService } from '@/features/dashboard/services/attendanceService'; 

import type { TimesheetSubmitRequest, TimesheetEntryRequest } from '@/types/timesheet.types';
import type { AllocationResponse } from '@/types/allocation.types';

// Cấu hình dayjs để tính tuần chính xác
dayjs.extend(isoWeek);

const { Text } = Typography;

interface TimesheetRow {
  projectId: number;
  projectName: string;
  projectCode: string;
  // Dữ liệu giờ làm việc các ngày
  mon: number; tue: number; wed: number; thu: number; fri: number; sat: number; sun: number;
}

export const WeeklyTimesheet = () => {
  const { message } = App.useApp();
  const { user } = useAuthStore();
  
  // State: Chọn tuần (Mặc định là tuần hiện tại)
  const [selectedWeek, setSelectedWeek] = useState<Dayjs>(dayjs().startOf('isoWeek'));
  const [rows, setRows] = useState<TimesheetRow[]>([]);

  // Tính ngày bắt đầu và kết thúc của tuần để gọi API
  const startStr = selectedWeek.format('YYYY-MM-DD');
  const endStr = selectedWeek.endOf('isoWeek').format('YYYY-MM-DD');

  // 1. Fetch Allocations theo tuần (Chỉ hiện dự án active trong tuần này)
  const { data: allocations, isLoading: isLoadingAlloc } = useQuery({
    queryKey: ['my-allocations-weekly', user?.employeeId, startStr],
    queryFn: () => allocationService.getEmployeeAllocations(user?.employeeId || 0, startStr, endStr),
    enabled: !!user?.employeeId,
  });

  // [MỚI] 2. Fetch Dữ liệu Check-in/Check-out của tuần này để Validate
  const { data: attendanceData } = useQuery({
    queryKey: ['attendance-weekly', user?.employeeId, startStr],
    queryFn: () => attendanceService.getWeeklySummary(startStr, endStr),
    enabled: !!user?.employeeId,
  });

  // 3. Map dữ liệu Allocation sang các dòng của bảng
  useEffect(() => {
    if (allocations && allocations.length > 0) {
      const uniqueProjectMap = new Map<number, TimesheetRow>();

      allocations.forEach((alloc: AllocationResponse) => {
        // Lọc trùng dự án (nếu 1 người có 2 allocation trong cùng 1 dự án)
        if (!uniqueProjectMap.has(alloc.projectId)) {
          uniqueProjectMap.set(alloc.projectId, {
            projectId: alloc.projectId,
            projectName: alloc.projectName,
            projectCode: alloc.projectCode,
            mon: 0, tue: 0, wed: 0, thu: 0, fri: 0, sat: 0, sun: 0,
          });
        }
      });
      setRows(Array.from(uniqueProjectMap.values()));
    } else {
      setRows([]); 
    }
  }, [allocations]);

  // 4. Mutation: Gửi Timesheet
  const { mutate: submitTimesheet, isPending: isSubmitting } = useMutation({
    mutationFn: timesheetService.submitTimesheet,
    onSuccess: () => {
      message.success('Đã nộp Timesheet thành công!');
    },
    onError: (err: any) => {
      message.error(err.response?.data?.message || 'Lỗi khi nộp Timesheet');
    }
  });

  // Xử lý khi nhập số giờ
  const handleHoursChange = (projectId: number, dayKey: string, value: number | null) => {
    setRows(prev => prev.map(row => 
      row.projectId === projectId ? { ...row, [dayKey]: value || 0 } : row
    ));
  };

  // Tính tổng giờ theo dòng (Dự án)
  const calculateRowTotal = (row: TimesheetRow) => {
    return row.mon + row.tue + row.wed + row.thu + row.fri + row.sat + row.sun;
  };

  // Tính tổng giờ theo cột (Ngày)
  const calculateDayTotal = (dayKey: keyof TimesheetRow) => {
    return rows.reduce((sum, row) => sum + (row[dayKey] as number || 0), 0);
  };

  // [LOGIC QUAN TRỌNG] Xử lý Submit kèm Validation Check-in
  const handleSubmit = () => {
    if (rows.length === 0) {
        message.warning("Không có dự án nào để chấm công.");
        return;
    }

    const entries: TimesheetEntryRequest[] = [];
    const weekStart = selectedWeek;
    let hasError = false; // Cờ đánh dấu lỗi

    // Danh sách các key ngày trong row
    const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    // Duyệt qua từng ngày trong tuần
    for (let i = 0; i < days.length; i++) {
        const dayKey = days[i];
        const dateStr = weekStart.add(i, 'day').format('YYYY-MM-DD');
        
        // 1. Tính tổng giờ user nhập cho ngày này (trên tất cả dự án)
        let totalLoggedForDay = 0;
        rows.forEach(row => {
            totalLoggedForDay += (row[dayKey as keyof TimesheetRow] as number) || 0;
        });

        // 2. Lấy giờ thực tế từ máy chấm công (attendanceData trả về Map<DateString, Hours>)
        const actualWorked = attendanceData ? (attendanceData[dateStr] || 0) : 0;

        // 3. Thực hiện Validate
        // Nếu có nhập giờ (>0)
        if (totalLoggedForDay > 0) {
            // Trường hợp 1: Chưa check-in hoặc quên check-out (giờ thực tế = 0)
            if (actualWorked === 0) {
                message.error(`Ngày ${dayjs(dateStr).format('DD/MM')}: Bạn chưa Check-in/Check-out hoàn tất, không thể nhập giờ.`);
                hasError = true;
                break; // Dừng vòng lặp ngay khi gặp lỗi
            }
            // Trường hợp 2: Nhập lố giờ check-in (Gian lận thời gian)
            if (totalLoggedForDay > actualWorked) {
                message.error(`Ngày ${dayjs(dateStr).format('DD/MM')}: Tổng giờ nhập (${totalLoggedForDay}h) vượt quá giờ Check-in thực tế (${actualWorked}h).`);
                hasError = true;
                break; // Dừng vòng lặp
            }

            // Nếu hợp lệ -> Đẩy dữ liệu vào mảng entries để gửi đi
            rows.forEach(row => {
                const hours = row[dayKey as keyof TimesheetRow] as number;
                if (hours > 0) {
                    entries.push({
                        projectId: row.projectId,
                        workDate: dateStr,
                        hoursWorked: hours,
                        description: ''
                    });
                }
            });
        }
    }

    if (hasError) return; // Nếu có lỗi thì không gửi request

    if (entries.length === 0) {
        message.warning("Vui lòng nhập giờ làm việc trước khi gửi.");
        return;
    }

    const payload: TimesheetSubmitRequest = {
        periodStart: weekStart.format('YYYY-MM-DD'),
        entries: entries
    };

    submitTimesheet(payload);
  };

  // Định nghĩa cột cho ngày trong tuần
  const weekDays = [
    { key: 'mon', label: 'T2', date: selectedWeek },
    { key: 'tue', label: 'T3', date: selectedWeek.add(1, 'day') },
    { key: 'wed', label: 'T4', date: selectedWeek.add(2, 'day') },
    { key: 'thu', label: 'T5', date: selectedWeek.add(3, 'day') },
    { key: 'fri', label: 'T6', date: selectedWeek.add(4, 'day') },
    { key: 'sat', label: 'T7', date: selectedWeek.add(5, 'day') },
    { key: 'sun', label: 'CN', date: selectedWeek.add(6, 'day') },
  ];

  const columns = [
    {
      title: 'Dự án',
      dataIndex: 'projectName',
      key: 'projectName',
      fixed: 'left' as const,
      width: 250,
      render: (text: string, r: TimesheetRow) => (
        <Space direction="vertical" size={0}>
            <Text strong>{text}</Text>
            <Text type="secondary" style={{fontSize: 12}}>{r.projectCode}</Text>
        </Space>
      )
    },
    ...weekDays.map(day => ({
      title: (
        <div style={{ textAlign: 'center' }}>
            <div>{day.label}</div>
            <div style={{ fontSize: 11, color: '#888', fontWeight: 'normal' }}>
                {day.date.format('DD/MM')}
            </div>
        </div>
      ),
      dataIndex: day.key,
      key: day.key,
      width: 80,
      render: (val: number, record: TimesheetRow) => (
        <InputNumber 
            min={0} max={24} step={0.5} 
            value={val} 
            onChange={(v) => handleHoursChange(record.projectId, day.key, v)}
            style={{ width: '100%' }}
            controls={false} // Ẩn nút tăng giảm cho gọn
        />
      )
    })),
    {
      title: 'Tổng',
      width: 70,
      fixed: 'right' as const,
      render: (_: any, r: TimesheetRow) => <Tag color="blue">{calculateRowTotal(r)}</Tag>
    }
  ];

  return (
    <Card bordered={false}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <Space>
                <CalendarOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                <Text strong style={{ fontSize: 16 }}>Tuần làm việc:</Text>
                <DatePicker 
                    picker="week" 
                    value={selectedWeek} 
                    onChange={d => d && setSelectedWeek(d.startOf('isoWeek'))} 
                    format="[Tuần] w, YYYY"
                    allowClear={false}
                />
            </Space>
            <Button type="primary" icon={<SendOutlined />} onClick={handleSubmit} loading={isSubmitting}>
                Gửi Timesheet
            </Button>
        </div>

        {!isLoadingAlloc && rows.length === 0 && (
            <Alert 
                message="Chưa có dự án"
                description="Bạn chưa được phân bổ vào dự án nào trong tuần này." 
                type="warning" 
                showIcon 
                style={{marginBottom: 16}} 
            />
        )}

        <Table
            dataSource={rows}
            columns={columns}
            rowKey="projectId"
            pagination={false}
            loading={isLoadingAlloc}
            scroll={{ x: 1000 }}
            bordered
            summary={() => (
                <Table.Summary fixed>
                    <Table.Summary.Row style={{ backgroundColor: '#fafafa' }}>
                        <Table.Summary.Cell index={0}><Text strong>Tổng cộng ngày:</Text></Table.Summary.Cell>
                        {weekDays.map((d, index) => {
                            const total = calculateDayTotal(d.key as keyof TimesheetRow);
                            return (
                                <Table.Summary.Cell index={index + 1} key={index} align="center">
                                    <Text strong type={total > 8 ? 'danger' : 'secondary'}>{total}</Text>
                                </Table.Summary.Cell>
                            )
                        })}
                        <Table.Summary.Cell index={8}><Text strong>-</Text></Table.Summary.Cell>
                    </Table.Summary.Row>
                </Table.Summary>
            )}
        />
    </Card>
  );
};