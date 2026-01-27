import { State } from '@progress/kendo-data-query';

export const environment = {
  production: true,
  // StaffPerformanceUrl: 'http://10.195.202.119:5002/api/',
  // StaffPerformanceUrl: 'http://172.20.20.53:5002/api/',
  StaffPerformanceUrl: 'http://10.10.85.60:5002/api/',

  // AttachmentsPath: 'https://localhost:44396/Attachments/',
  // AttachmentsPath: 'http://172.20.20.53:5002/Attachments/',
  AttachmentsPath: 'http://10.10.85.60:5002/Attachments/',
};
export const PageState: State = {
  skip: 0,
  take: 50
};

export const PageSizes: any = [10, 20, 50, 100, 200, 500, 1000];

export const pageSize = 100;