import { useState } from 'react';
import { Card, DatePicker, Table, InputNumber, Button, Space, message } from 'antd';
import { SaveOutlined, SendOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(isoWeek);

interface TimesheetEntry {
  projectId: number;
  projectName: string;
  mon: number;
  tue: number;
  wed: number;
  thu: number;
  fri: number;
  sat: number;
  sun: number;
}

export const WeeklyTimesheet = () => {
  const [selectedWeek, setSelectedWeek] = useState<Dayjs>(dayjs().startOf('isoWeek'));
  const [entries, setEntries] = useState<TimesheetEntry[]>([
    {
      projectId: 1,
      projectName: 'Project A',
      mon: 0,
      tue: 0,
      wed: 0,
      thu: 0,
      fri: 0,
      sat: 0,
      sun: 0,
    },
  ]);

  const weekDays = [
    { key: 'mon', label: 'Mon', date: selectedWeek },
    { key: 'tue', label: 'Tue', date: selectedWeek.add(1, 'day') },
    { key: 'wed', label: 'Wed', date: selectedWeek.add(2, 'day') },
    { key: 'thu', label: 'Thu', date: selectedWeek.add(3, 'day') },
    { key: 'fri', label: 'Fri', date: selectedWeek.add(4, 'day') },
    { key: 'sat', label: 'Sat', date: selectedWeek.add(5, 'day') },
    { key: 'sun', label: 'Sun', date: selectedWeek.add(6, 'day') },
  ];

  const handleHoursChange = (projectId: number, day: string, value: number | null) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.projectId === projectId
          ? { ...entry, [day]: value || 0 }
          : entry
      )
    );
  };

  const calculateDayTotal = (day: string) => {
    return entries.reduce((sum, entry) => sum + (entry[day as keyof TimesheetEntry] as number || 0), 0);
  };

  const calculateProjectTotal = (entry: TimesheetEntry) => {
    return entry.mon + entry.tue + entry.wed + entry.thu + entry.fri + entry.sat + entry.sun;
  };

  const handleSubmit = () => {
    message.success('Timesheet submitted successfully!');
  };

  const columns = [
    {
      title: 'Project',
      dataIndex: 'projectName',
      key: 'projectName',
      fixed: 'left' as const,
      width: 200,
    },
    ...weekDays.map((day) => ({
      title: (
        <div>
          <div>{day.label}</div>
          <div style={{ fontSize: 11, fontWeight: 'normal' }}>
            {day.date.format('DD/MM')}
          </div>
        </div>
      ),
      dataIndex: day.key,
      key: day.key,
      width: 100,
      render: (value: number, record: TimesheetEntry) => (
        <InputNumber
          min={0}
          max={24}
          step={0.5}
          value={value}
          onChange={(val) => handleHoursChange(record.projectId, day.key, val)}
          style={{ width: '100%' }}
        />
      ),
    })),
    {
      title: 'Total',
      key: 'total',
      fixed: 'right' as const,
      width: 80,
      render: (_: any, record: TimesheetEntry) => (
        <strong>{calculateProjectTotal(record)}h</strong>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card
        title="Weekly Timesheet"
        extra={
          <DatePicker
            picker="week"
            value={selectedWeek}
            onChange={(date) => date && setSelectedWeek(date.startOf('isoWeek'))}
            format="[Week] WW, YYYY"
          />
        }
      >
        <Table
          columns={columns}
          dataSource={entries}
          pagination={false}
          rowKey="projectId"
          scroll={{ x: 1000 }}
          footer={() => (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Daily Totals: </strong>
                {weekDays.map((day) => (
                  <span key={day.key} style={{ marginLeft: 16 }}>
                    {day.label}: <strong>{calculateDayTotal(day.key)}h</strong>
                  </span>
                ))}
              </div>
              <Space>
                <Button icon={<SaveOutlined />}>
                  Save Draft
                </Button>
                <Button type="primary" icon={<SendOutlined />} onClick={handleSubmit}>
                  Submit
                </Button>
              </Space>
            </div>
          )}
        />
      </Card>
    </div>
  );
};