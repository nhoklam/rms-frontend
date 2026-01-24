import { useState, useRef } from 'react';
import { Card, DatePicker, Row, Col, Typography, Statistic, Divider, Descriptions, Tag, Alert, Button } from 'antd';
import { DollarOutlined, PrinterOutlined, BankOutlined, ClockCircleOutlined, FallOutlined, RiseOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { useReactToPrint } from 'react-to-print'; // [1] Import thư viện in

import { payrollService } from '../services/payrollService';
import { useAuthStore } from '@/stores/useAuthStore';
import { PayslipTemplate } from '../components/PayslipTemplate'; // [2] Import Template

const { Title, Text } = Typography;

export const PayrollPage = () => {
  const { user } = useAuthStore();
  const [selectedMonth, setSelectedMonth] = useState<Dayjs>(dayjs());

  const month = selectedMonth.month() + 1;
  const year = selectedMonth.year();

  // Ref để trỏ tới component cần in
  const printRef = useRef<HTMLDivElement>(null); 

  const { data: payslip, isLoading, isError } = useQuery({
    queryKey: ['payroll-preview', user?.employeeId, month, year],
    queryFn: () => payrollService.getPreview(user?.employeeId || 0, month, year),
    enabled: !!user?.employeeId,
  });

  // [3] Cấu hình hàm in
  const handlePrint = useReactToPrint({
    contentRef: printRef, // Phiên bản mới dùng contentRef, bản cũ dùng content: () => printRef.current
    documentTitle: `Phieu_Luong_${user?.username}_${month}_${year}`,
  });

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  const formatHours = (val: number | undefined) => (val ? `${val}h` : '0h');

  return (
    <div style={{ padding: 24 }}>
      {/* Header & Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
            <Title level={3} style={{ margin: 0 }}>Phiếu Lương Cá Nhân</Title>
            <Text type="secondary">Xem chi tiết thu nhập và khấu trừ hàng tháng</Text>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
            <DatePicker 
                picker="month" 
                value={selectedMonth} 
                onChange={(val) => val && setSelectedMonth(val)} 
                allowClear={false}
                format="MM/YYYY"
                size="large"
            />
            {/* [4] Gắn hàm in vào nút */}
            <Button 
                icon={<PrinterOutlined />} 
                size="large" 
                onClick={() => handlePrint()}
                disabled={!payslip} // Chỉ in được khi có dữ liệu
            >
                In phiếu
            </Button>
        </div>
      </div>

      {isLoading && <Card loading variant="borderless" />}
      
      {isError && (
          <Alert message="Không thể tải dữ liệu lương" description="Có thể tháng này chưa chốt công." type="error" showIcon />
      )}

      {payslip && (
        <>
          {/* [5] Render Template ẩn (chỉ dùng để in) */}
          <div style={{ display: 'none' }}>
            <PayslipTemplate 
                ref={printRef} 
                data={payslip} 
                month={month} 
                year={year} 
            />
          </div>

          {/* --- Phần hiển thị UI trên web (Giữ nguyên code cũ) --- */}
          <Card 
            variant="borderless" 
            style={{ marginBottom: 24, background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)' }}
            styles={{ body: { padding: '24px 32px' } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
                <div>
                    <div style={{ fontSize: 16, opacity: 0.9, marginBottom: 4 }}>LƯƠNG THỰC LĨNH THÁNG {month}/{year}</div>
                    <div style={{ fontSize: 36, fontWeight: 'bold' }}>{formatCurrency(payslip.finalSalary)}</div>
                </div>
                <BankOutlined style={{ fontSize: 48, opacity: 0.5 }} />
            </div>
          </Card>

          <Row gutter={[24, 24]}>
            {/* Cột 1: Thông tin công */}
            <Col xs={24} lg={8}>
                <Card title={<><ClockCircleOutlined /> Thời gian làm việc</>} variant="borderless" style={{ height: '100%' }}>
                    <Descriptions column={1} size="small" bordered>
                        <Descriptions.Item label="Ngày công chuẩn">{payslip.standardWorkDays} ngày</Descriptions.Item>
                        <Descriptions.Item label="Tổng giờ làm">
                            <Text strong>{formatHours(payslip.totalWorkHours)}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Giờ Tăng ca (OT)">
                            <Tag color="green">+{formatHours(payslip.totalOtHours)}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Giờ Đi muộn">
                            <Tag color="red">-{formatHours(payslip.totalLateHours)}</Tag>
                        </Descriptions.Item>
                    </Descriptions>
                    <Divider dashed />
                    <Statistic 
                        title="Mức lương cơ sở" 
                        value={payslip.baseSalary} 
                        formatter={(val) => formatCurrency(Number(val))}
                        valueStyle={{ fontSize: 18 }}
                    />
                </Card>
            </Col>

            {/* Cột 2: Thu nhập */}
            <Col xs={24} lg={8}>
                <Card title={<><RiseOutlined style={{color: '#52c41a'}}/> Các khoản thu nhập</>} variant="borderless" style={{ height: '100%' }}>
                    <Descriptions column={1} size="small">
                        <Descriptions.Item label="Lương cứng (Base)">
                            {formatCurrency(payslip.baseSalary)}
                        </Descriptions.Item>
                        <Descriptions.Item label="Lương OT">
                            <Text type="success">+{formatCurrency(payslip.otPay)}</Text>
                        </Descriptions.Item>
                    </Descriptions>
                    <Divider />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text strong>Tổng thu nhập:</Text>
                        <Text strong style={{ color: '#52c41a' }}>
                            {formatCurrency(payslip.baseSalary + payslip.otPay)}
                        </Text>
                    </div>
                </Card>
            </Col>

            {/* Cột 3: Khấu trừ */}
            <Col xs={24} lg={8}>
                <Card title={<><FallOutlined style={{color: '#f5222d'}}/> Các khoản khấu trừ</>} variant="borderless" style={{ height: '100%' }}>
                    <Descriptions column={1} size="small">
                        <Descriptions.Item label="Phạt đi muộn">
                            <Text type="danger">-{formatCurrency(payslip.lateDeduction)}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Bảo hiểm (10.5%)">
                            <Text type="danger">-{formatCurrency(payslip.insuranceDeduction)}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="Thuế TNCN">
                            <Text type="danger">-{formatCurrency(payslip.taxDeduction)}</Text>
                        </Descriptions.Item>
                    </Descriptions>
                    <Divider />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text strong>Tổng khấu trừ:</Text>
                        <Text strong style={{ color: '#f5222d' }}>
                            -{formatCurrency(payslip.lateDeduction + payslip.insuranceDeduction + payslip.taxDeduction)}
                        </Text>
                    </div>
                </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};