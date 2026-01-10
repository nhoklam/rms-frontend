import { useState, useEffect } from 'react';
import { Card, DatePicker, Table, InputNumber, Button, Space, App, Alert, Tag } from 'antd';
import { SaveOutlined, SendOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { allocationService } from '@/features/allocations/services/allocationService';
import { timesheetService } from '../services/timesheetService';
import type { TimesheetSubmitRequest, TimesheetEntryRequest } from '@/types/timesheet.types';
import type { AllocationResponse } from '@/types/allocation.types';

dayjs.extend(isoWeek);

interface TimesheetRow {
  projectId: number;
  projectName: string;
  // Các ngày trong tuần
  mon: number; tue: number; wed: number; thu: number; fri: number; sat: number; sun: number;
}

export const WeeklyTimesheet = () => {
  const { message } = App.useApp();
  const { user } = useAuthStore();
  const [selectedWeek, setSelectedWeek] = useState<Dayjs>(dayjs().startOf('isoWeek'));
  const [rows, setRows] = useState<TimesheetRow[]>([]);

  // Format ngày để gửi API
  const startStr = selectedWeek.format('YYYY-MM-DD');
  const endStr = selectedWeek.endOf('isoWeek').format('YYYY-MM-DD');

  // 1. Lấy danh sách Allocation theo tuần (ĐÃ SỬA: Truyền ngày tháng)
  const { data: allocations, isLoading: isLoadingAlloc } = useQuery({
    // QueryKey thay đổi theo tuần -> Tự động refetch khi đổi tuần
    queryKey: ['my-allocations', user?.employeeId, startStr],
    queryFn: () => allocationService.getEmployeeAllocations(user?.employeeId || 0, startStr, endStr),
    enabled: !!user?.employeeId,
  });

  // 2. Map allocation sang các dòng của bảng (ĐÃ SỬA: Lọc trùng dự án)
  useEffect(() => {
    if (allocations && allocations.length > 0) {
      // Dùng Map để đảm bảo mỗi Project chỉ hiện 1 dòng
      const uniqueProjectMap = new Map<number, TimesheetRow>();

      allocations.forEach((alloc: AllocationResponse) => {
        if (!uniqueProjectMap.has(alloc.projectId)) {
          uniqueProjectMap.set(alloc.projectId, {
            projectId: alloc.projectId,
            projectName: `${alloc.projectCode} - ${alloc.projectName}`,
            mon: 0, tue: 0, wed: 0, thu: 0, fri: 0, sat: 0, sun: 0,
          });
        }
      });

      setRows(Array.from(uniqueProjectMap.values()));
    } else {
      setRows([]); 
    }
  }, [allocations]);

  // 3. Mutation Gửi Timesheet
  const { mutate: submitTimesheet, isPending: isSubmitting } = useMutation({
    mutationFn: timesheetService.submitTimesheet,
    onSuccess: () => {
      message.success('Đã nộp Timesheet thành công!');
    },
    onError: (err: any) => {
      message.error(err.response?.data?.message || 'Lỗi khi nộp Timesheet');
    }
  });

  const handleHoursChange = (projectId: number, dayKey: string, value: number | null) => {
    setRows(prev => prev.map(row => 
      row.projectId === projectId ? { ...row, [dayKey]: value || 0 } : row
    ));
  };

  const calculateRowTotal = (row: TimesheetRow) => {
    return row.mon + row.tue + row.wed + row.thu + row.fri + row.sat + row.sun;
  };

  const calculateDayTotal = (dayKey: keyof TimesheetRow) => {
    return rows.reduce((sum, row) => sum + (row[dayKey] as number || 0), 0);
  };

  const handleSubmit = () => {
    if (rows.length === 0) {
        message.warning("Không có dự án nào để chấm công.");
        return;
    }

    const entries: TimesheetEntryRequest[] = [];
    const weekStart = selectedWeek; 

    rows.forEach(row => {
        const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        days.forEach((day, index) => {
            const hours = row[day as keyof TimesheetRow] as number;
            // Chỉ gửi những ngày có nhập giờ (> 0)
            if (hours > 0) {
                entries.push({
                    projectId: row.projectId,
                    workDate: weekStart.add(index, 'day').format('YYYY-MM-DD'),
                    hoursWorked: hours,
                    description: '' 
                });
            }
        });
    });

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
      render: (text: string) => <span style={{fontWeight: 500}}>{text}</span>
    },
    ...weekDays.map(day => ({
      title: `${day.label} (${day.date.format('DD/MM')})`,
      dataIndex: day.key,
      key: day.key,
      width: 100,
      render: (val: number, record: TimesheetRow) => (
        <InputNumber 
            min={0} max={24} step={0.5} 
            value={val} 
            onChange={(v) => handleHoursChange(record.projectId, day.key, v)}
            style={{width: '100%'}}
            // Disable input tương lai (tuỳ chọn nghiệp vụ)
            // disabled={day.date.isAfter(dayjs(), 'day')} 
        />
      )
    })),
    {
      title: 'Tổng',
      width: 80,
      fixed: 'right' as const,
      render: (_: any, r: TimesheetRow) => <Tag color="blue">{calculateRowTotal(r)}h</Tag>
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card 
        title="Bảng Chấm Công Tuần" 
        extra={
            <DatePicker 
                picker="week" 
                value={selectedWeek} 
                onChange={d => d && setSelectedWeek(d.startOf('isoWeek'))} 
                format="[Tuần] w, YYYY"
                allowClear={false}
            />
        }
      >
        {!isLoadingAlloc && rows.length === 0 && (
        <Alert 
            message={<span style={{ fontWeight: 'bold' }}>Không có dự án khả dụng</span>}
            description="Bạn chưa được phân bổ (Allocation) vào dự án nào trong khoảng thời gian này." 
            type="warning" 
            showIcon 
            style={{marginBottom: 16}} 
        />
        )}

        <Table
            dataSource={rows}
            columns={columns}
            rowKey="projectId" // Đã fix logic duplicate nên key này an toàn
            pagination={false}
            loading={isLoadingAlloc}
            scroll={{ x: 1000 }}
            footer={() => (
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                    <Space size="large">
                        <strong>Tổng cộng:</strong>
                        {weekDays.map(d => {
                            const total = calculateDayTotal(d.key as keyof TimesheetRow);
                            return (
                                <div key={d.key} style={{textAlign: 'center'}}>
                                    <div style={{fontSize: 12, color: '#888'}}>{d.label}</div>
                                    <div style={{fontWeight: 'bold', color: total > 8 ? 'red' : 'inherit'}}>{total}h</div>
                                </div>
                            )
                        })}
                    </Space>
                    <Space>
                        <Button icon={<SaveOutlined />}>Lưu nháp</Button>
                        <Button type="primary" icon={<SendOutlined />} onClick={handleSubmit} loading={isSubmitting}>
                            Gửi duyệt (Submit)
                        </Button>
                    </Space>
                </div>
            )}
        />
      </Card>
    </div>
  );
};