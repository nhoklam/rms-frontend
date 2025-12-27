import { ConfigProvider, App as AntdApp } from 'antd';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
// SỬA LỖI: Dùng Named Import (có dấu ngoặc nhọn) để khớp với 'export const AppRoutes'
import { AppRoutes } from './router'; 
import 'dayjs/locale/vi';
import dayjs from 'dayjs';

dayjs.locale('vi');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 4,
          },
        }}
      >
        {/* Bao bọc AntdApp để dùng hook useApp() */}
        <AntdApp>
          {/* SỬA LỖI: Dùng BrowserRouter thay vì RouterProvider */}
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;