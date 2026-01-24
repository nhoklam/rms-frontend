import { useState, useRef } from 'react';
import { Card, Button, Spin, Alert, Modal, FloatButton } from 'antd';
import { FilePdfOutlined, PrinterOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/stores/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import { useReactToPrint } from 'react-to-print';

import { employeeService } from '@/features/resources/services/employeeService';
import { allocationService } from '@/features/allocations/services/allocationService';
import { CVTemplate } from '@/features/resources/components/CVTemplate';

export const ProfilePage = () => {
  const { user } = useAuthStore();
  const [isCVOpen, setIsCVOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!user?.employeeId) {
    return (
      <div style={{ padding: 24 }}>
        <Alert 
          title="Tài khoản chưa liên kết" // [FIX] Đổi message -> title
          description="Tài khoản này chưa được liên kết với hồ sơ nhân viên."
          type="warning" 
          showIcon 
        />
      </div>
    );
  }

  const { data: profile } = useQuery({ 
    queryKey: ['employee', user.employeeId], 
    queryFn: () => employeeService.getProfile(user.employeeId!)
  });

  const { data: skills } = useQuery({ 
    queryKey: ['emp-skills', user.employeeId], 
    queryFn: () => employeeService.getSkills(user.employeeId!)
  });

  const { data: projectHistory } = useQuery({ 
    queryKey: ['emp-project-history', user.employeeId], 
    queryFn: () => allocationService.getProjectHistory(user.employeeId!)
  });

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `CV_${profile?.fullName || 'Employee'}`,
  });

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ padding: 0 }}>
         <Alert 
            title="Đây là hồ sơ gốc của bạn" // [FIX] Đổi message -> title
            description="Dữ liệu này được dùng để tạo CV gửi khách hàng." 
            type="info" 
            showIcon 
            style={{ margin: '0 24px 16px 24px' }}
            action={
                <Button type="primary" icon={<FilePdfOutlined />} onClick={() => setIsCVOpen(true)}>
                    Xem & Xuất CV
                </Button>
            }
         />
         
         <div style={{ padding: '0 24px' }}>
            <Card title="Hồ sơ nhân viên (Xem chi tiết)">
                <p>Để xem và cập nhật kỹ năng chi tiết, vui lòng truy cập:</p>
                <Button type="link" href={`/resources/${user.employeeId}`}>
                    Đi tới trang quản lý Kỹ năng & Hồ sơ chi tiết &rarr;
                </Button>
            </Card>
         </div>
      </div>

      <FloatButton 
        icon={<FilePdfOutlined />} 
        type="primary" 
        tooltip="Xuất CV PDF" 
        onClick={() => setIsCVOpen(true)} 
        style={{ right: 24, bottom: 24 }}
      />

      <Modal
        title="Xem trước CV (CV Preview)"
        open={isCVOpen}
        onCancel={() => setIsCVOpen(false)}
        width={800}
        footer={[
            <Button key="cancel" onClick={() => setIsCVOpen(false)}>Đóng</Button>,
            <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={() => handlePrint()}>
                Tải xuống PDF / In
            </Button>
        ]}
        style={{ top: 20 }}
      >
        <div style={{ background: '#555', padding: 20, overflow: 'auto', maxHeight: '70vh', display: 'flex', justifyContent: 'center' }}>
            {profile && (
                <div style={{ width: '210mm', minHeight: '297mm', background: 'white', boxShadow: '0 0 10px rgba(0,0,0,0.5)' }}>
                    <CVTemplate 
                        ref={printRef}
                        profile={profile}
                        skills={skills || []}
                        allocations={projectHistory || []}
                    />
                </div>
            )}
            {!profile && <Spin />}
        </div>
      </Modal>
    </div>
  );
};