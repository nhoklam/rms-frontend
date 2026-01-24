import dayjs from 'dayjs';

export const formatDate = {
  // Display format: DD/MM/YYYY
  toDisplay: (date: string | Date): string => {
    return dayjs(date).format('DD/MM/YYYY');
  },

  // API format: YYYY-MM-DD
  toAPI: (date: string | Date): string => {
    return dayjs(date).format('YYYY-MM-DD');
  },

  // Parse from API
  fromAPI: (dateString: string) => {
    return dayjs(dateString);
  },
};