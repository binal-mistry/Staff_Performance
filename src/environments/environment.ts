import { State } from '@progress/kendo-data-query';
// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,


  // StaffPerformanceUrl: 'https://localhost:44396/api/',
  // StaffPerformanceUrl: 'http://10.195.202.119:5002/api/'
  // StaffPerformanceUrl: 'http://172.20.20.53:5002/api/',
  StaffPerformanceUrl: 'http://10.10.85.60:5002/api/',

  AttachmentsPath: 'http://10.10.85.60:5002/Attachments/',
  // AttachmentsPath: 'http://172.20.20.53:5002/Attachments/',
  // AttachmentsPath: 'https://localhost:44396/Attachments/',

};
export const PageState: State = {
  skip: 0,
  take: 50
};

export const PageSizes: any = [10, 20, 50, 100, 200, 500, 1000];

export const pageSize = 100;

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
