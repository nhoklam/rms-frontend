import { Tag } from 'antd';
import { AllocationStatus, TimesheetStatus, ProjectStatus } from '@/types/enums';

interface StatusTagProps {
  status: AllocationStatus | TimesheetStatus | ProjectStatus;
}

export const StatusTag = ({ status }: StatusTagProps) => {
  const getColor = () => {
    switch (status) {
      case AllocationStatus.ACTIVE:
      case TimesheetStatus.APPROVED:
      case ProjectStatus.ACTIVE:
        return 'green';
      
      case AllocationStatus.COMPLETED:
      case TimesheetStatus.SUBMITTED:
      case ProjectStatus.CLOSED:
        return 'blue';
      
      case AllocationStatus.TERMINATED:
      case TimesheetStatus.REJECTED:
        return 'red';
      
      case TimesheetStatus.DRAFT:
      case ProjectStatus.PIPELINE:
        return 'default';
      
      case ProjectStatus.HOLD:
        return 'orange';
      
      default:
        return 'default';
    }
  };

  return <Tag color={getColor()}>{status}</Tag>;
};