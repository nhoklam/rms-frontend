import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/useAuthStore';

// Layouts & Components
import { MainLayout } from './layouts/MainLayout';
import { GuardedRoute } from './components/GuardedRoute';

// Auth Pages
import { LoginPage } from './features/auth/pages/LoginPage';
import { ProfilePage } from './features/auth/pages/ProfilePage';

// Feature Pages
import { MasterDataPage } from './features/admin/pages/MasterDataPage';
import { DashboardPage } from './features/dashboard/pages/DashboardPage';
import { ResourceSearchPage } from './features/resources/pages/ResourceSearchPage';
import { ProjectsPage } from './features/projects/pages/ProjectsPage';
import { TimesheetsPage } from './features/timesheets/pages/TimesheetsPage';
import { AllocationsPage } from './features/allocations/pages/AllocationsPage';
import { UserManagementPage } from './features/admin/pages/UserManagementPage';
import { EmployeeProfilePage } from './features/resources/pages/EmployeeProfilePage';
// Admin Pages
import { AuditLogPage } from './features/admin/pages/AuditLogPage';

export const AppRoutes = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { user } = useAuthStore.getState(); // Lấy user để check role thủ công nếu GuardedRoute chưa hỗ trợ mảng

  // Helper check role đơn giản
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
        {/* Dashboard (Trang chủ) */}
        <Route index element={<DashboardPage />} />

        {/* User Profile */}
        <Route path="profile" element={<ProfilePage />} />

        {/* Feature Modules */}
        <Route path="resources" element={<ResourceSearchPage />} />
        <Route 
            path="resources/:id" 
            element={
              <GuardedRoute>
                <EmployeeProfilePage />
              </GuardedRoute>
            } 
          />
        <Route path="projects" element={<ProjectsPage />} />
        
        {/* [FIX] Chặn Allocations bằng logic thủ công hoặc GuardedRoute nâng cấp */}
        <Route 
            path="allocations" 
            element={
                canAccessAllocations ? <AllocationsPage /> : <Navigate to="/" replace />
            } 
        />
        
        <Route path="timesheets" element={<TimesheetsPage />} />

        {/* 3. Admin Routes (Yêu cầu quyền ROLE_ADMIN) */}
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
        <Route path="admin/master-data" element={
            <GuardedRoute requiredRole="ROLE_ADMIN"><MasterDataPage /></GuardedRoute>
        } />
      </Route>

      {/* 4. Catch-all: Chuyển hướng về trang chủ nếu URL không tồn tại */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};