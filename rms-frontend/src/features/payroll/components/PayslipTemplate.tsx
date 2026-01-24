import React from 'react';
import { Descriptions, Divider, Typography, Row, Col, Table } from 'antd';
import dayjs from 'dayjs';
import type { Payslip } from '../services/payrollService';

const { Title, Text } = Typography;

interface PayslipTemplateProps {
  data: Payslip;
  month: number;
  year: number;
}

// Sử dụng React.forwardRef để thư viện in có thể tham chiếu tới component này
export const PayslipTemplate = React.forwardRef<HTMLDivElement, PayslipTemplateProps>(
  ({ data, month, year }, ref) => {
    
    const formatCurrency = (value: number) => 
      new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

    // Định nghĩa cột cho bảng chi tiết
    const columns = [
      { title: 'Khoản mục', dataIndex: 'item', key: 'item' },
      { title: 'Chi tiết', dataIndex: 'detail', key: 'detail', align: 'right' as const },
      { title: 'Số tiền', dataIndex: 'amount', key: 'amount', align: 'right' as const },
    ];

    const incomeData = [
      { key: '1', item: 'Lương cơ bản', detail: `${data.standardWorkDays} ngày công`, amount: formatCurrency(data.baseSalary) },
      { key: '2', item: 'Lương làm thêm (OT)', detail: `${data.totalOtHours} giờ`, amount: formatCurrency(data.otPay) },
    ];

    const deductionData = [
      { key: '1', item: 'Phạt đi muộn', detail: `${data.totalLateHours} giờ`, amount: formatCurrency(data.lateDeduction) },
      { key: '2', item: 'Bảo hiểm (10.5%)', detail: 'BHXH, BHYT, BHTN', amount: formatCurrency(data.insuranceDeduction) },
      { key: '3', item: 'Thuế TNCN', detail: 'Tạm tính', amount: formatCurrency(data.taxDeduction) },
    ];

    return (
      // Container chính mô phỏng khổ giấy A4
      <div ref={ref} style={{ padding: '40px', background: '#fff', color: '#000', fontFamily: 'Times New Roman, serif' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <Title level={3} style={{ margin: 0, textTransform: 'uppercase' }}>Công Ty RMS Technology</Title>
          <Text>Số 123, Đường ABC, Quận XYZ, TP. Hồ Chí Minh</Text>
          <Divider style={{ margin: '12px 0', borderColor: '#000' }} />
          <Title level={2} style={{ marginTop: 10 }}>PHIẾU LƯƠNG THÁNG {month}/{year}</Title>
        </div>

        {/* Thông tin nhân viên */}
        <Descriptions column={2} bordered size="small" labelStyle={{ fontWeight: 'bold' }}>
          <Descriptions.Item label="Họ tên">{data.employeeName}</Descriptions.Item>
          <Descriptions.Item label="Mã nhân viên">{data.employeeCode}</Descriptions.Item>
          <Descriptions.Item label="Chức vụ">{data.jobTitle}</Descriptions.Item>
          <Descriptions.Item label="Ngày in">{dayjs().format('DD/MM/YYYY')}</Descriptions.Item>
        </Descriptions>

        <div style={{ marginTop: 30 }}>
          <Row gutter={32}>
            {/* Cột Thu Nhập */}
            <Col span={12}>
              <Title level={5} style={{ textDecoration: 'underline' }}>I. CÁC KHOẢN THU NHẬP</Title>
              <Table 
                dataSource={incomeData} 
                columns={columns} 
                pagination={false} 
                size="small" 
                bordered
                summary={() => (
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={2}><strong>Tổng thu nhập</strong></Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right"><strong>{formatCurrency(data.baseSalary + data.otPay)}</strong></Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Col>

            {/* Cột Khấu Trừ */}
            <Col span={12}>
              <Title level={5} style={{ textDecoration: 'underline' }}>II. CÁC KHOẢN KHẤU TRỪ</Title>
              <Table 
                dataSource={deductionData} 
                columns={columns} 
                pagination={false} 
                size="small" 
                bordered
                summary={() => (
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={2}><strong>Tổng khấu trừ</strong></Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right"><strong>{formatCurrency(data.lateDeduction + data.insuranceDeduction + data.taxDeduction)}</strong></Table.Summary.Cell>
                  </Table.Summary.Row>
                )}
              />
            </Col>
          </Row>
        </div>

        {/* Tổng kết Thực Lĩnh */}
        <div style={{ marginTop: 40, border: '2px solid #000', padding: '15px', textAlign: 'center' }}>
          <Text style={{ fontSize: 16 }}>SỐ TIỀN THỰC LĨNH:</Text>
          <div style={{ fontSize: 24, fontWeight: 'bold', marginTop: 5 }}>
            {formatCurrency(data.finalSalary)}
          </div>
          <Text type="secondary" style={{ fontStyle: 'italic' }}>(Bằng chữ: .......................................................................................)</Text>
        </div>

        {/* Chữ ký */}
        <div style={{ marginTop: 50, display: 'flex', justifyContent: 'space-between', padding: '0 50px' }}>
          <div style={{ textAlign: 'center' }}>
            <Text strong>Người lập phiếu</Text>
            <br /><br /><br /><br />
            <Text>(Ký, họ tên)</Text>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Text strong>Người nhận</Text>
            <br /><br /><br /><br />
            <Text>{data.employeeName}</Text>
          </div>
        </div>
      </div>
    );
  }
);

PayslipTemplate.displayName = 'PayslipTemplate';