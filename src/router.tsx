import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore'; 

// Layouts & Components
import { MainLayout } from '@/layouts/MainLayout';
import { GuardedRoute } from '@/components/GuardedRoute';

// Auth Pages
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ProfilePage } from '@/features/auth/pages/ProfilePage';

// Feature Pages
import { PayrollPage } from '@/features/payroll/pages/PayrollPage'; // [MỚI] Trang Lương
import { TimeOffPage } from '@/features/timeoff/pages/TimeOffPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { MyAllocationsPage } from '@/features/allocations/pages/MyAllocationsPage';
import { ResourceSearchPage } from '@/features/resources/pages/ResourceSearchPage';
import { EmployeeProfilePage } from '@/features/resources/pages/EmployeeProfilePage';
import { ProjectsPage } from '@/features/projects/pages/ProjectsPage';
import { AllocationsPage } from '@/features/allocations/pages/AllocationsPage';
import { TimesheetsPage } from '@/features/timesheets/pages/TimesheetsPage';

// Admin Pages
import { AuditLogPage } from '@/features/admin/pages/AuditLogPage';
import { UserManagementPage } from '@/features/admin/pages/UserManagementPage';
import { MasterDataPage } from '@/features/admin/pages/MasterDataPage';

export const AppRoutes = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  // Helper check role đơn giản cho Allocations (RM hoặc Admin)
  const canAccessAllocations = user?.roles.some(r => r === 'ROLE_RM' || r === 'ROLE_ADMIN');

  return (
    <Routes>
      {/* 1. Public Route: Login */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />

      {/* 2. Protected Routes (Yêu cầu đăng nhập) */}
      <Route
        path="/"
        element={
          <GuardedRoute>
            <MainLayout />
          </GuardedRoute>
        }
      >
        {/* --- Dashboard (Trang chủ) --- */}
        <Route index element={<DashboardPage />} />

        {/* --- User Profile --- */}
        <Route path="profile" element={<ProfilePage />} />

        {/* --- Employee Module (Cho nhân viên) --- */}
        <Route path="my-allocations" element={<MyAllocationsPage />} />
        <Route path="timesheets" element={<TimesheetsPage />} />
        <Route path="time-off" element={<TimeOffPage />} />
        
        {/* [MỚI] Route xem Lương */}
        <Route path="payroll" element={<PayrollPage />} />

        {/* --- Resource Module --- */}
        <Route path="resources" element={<ResourceSearchPage />} />
        <Route 
            path="resources/:id" 
            element={
              <GuardedRoute>
                <EmployeeProfilePage />
              </GuardedRoute>
            } 
        />

        {/* --- Project Module --- */}
        <Route path="projects" element={<ProjectsPage />} />
        
        {/* --- Allocation Module (Quản lý) --- */}
        {/* Chỉ cho phép RM hoặc ADMIN truy cập trang quản lý phân bổ */}
        <Route 
            path="allocations" 
            element={
                canAccessAllocations ? <AllocationsPage /> : <Navigate to="/" replace />
            } 
        />

        {/* --- Admin Routes (Yêu cầu quyền ROLE_ADMIN) --- */}
        <Route 
          path="admin/audit-logs" 
          element={
            <GuardedRoute requiredRole="ROLE_ADMIN">
              <AuditLogPage />
            </GuardedRoute>
          } 
        />
        <Route 
          path="admin/users" 
          element={
            <GuardedRoute requiredRole="ROLE_ADMIN"><UserManagementPage /></GuardedRoute>
          } 
        />
        <Route 
          path="admin/master-data" 
          element={
            <GuardedRoute requiredRole="ROLE_ADMIN"><MasterDataPage /></GuardedRoute>
          } 
        />
      </Route>

      {/* 4. Catch-all: Chuyển hướng về trang chủ nếu URL không tồn tại */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};