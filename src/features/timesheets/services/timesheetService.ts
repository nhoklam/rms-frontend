import api from '@/config/api';
// ✅ Sửa lỗi 1484: Thêm 'type'
import type { ApiResponse } from '@/types/api.types';
// ✅ Sửa lỗi 2305 & 1484: Import từ đúng file và thêm 'type'
import type { TimesheetSubmitRequest } from '@/types/timesheet.types';

export const timesheetService = {
  submitTimesheet: async (data: TimesheetSubmitRequest) => {
    // ApiResponse<any> hoặc thay 'any' bằng TimesheetResponse nếu bạn đã định nghĩa
    const response = await api.post<ApiResponse<any>>('/timesheets', data);
    return response.data;
  }
};