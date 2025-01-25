
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RoleLocationModel } from '../../../../core/models/UserModels';// '../models/UserModels';
import { environment } from '../../../../../environments/environment';// 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})

export class StaffPerformanceDashboardService {

  constructor(public http: HttpClient) { }

  private reportingOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetReportingOfficerDetail';
  private dropdownData: string = environment.StaffPerformanceUrl + 'Establishment/GetDropDownList';
  private targetAndAchievedDetailsUrl: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/GetTargetAndAchievedDetails';

  GetReportingOfficerDetail(data: RoleLocationModel){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.reportingOfficerDetailUrl, body, { headers: header.headers })
  }

  
  GetDropDownData(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.dropdownData, body, { headers: header.headers })
  }

  GetTargetAndAchievedDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.targetAndAchievedDetailsUrl, body, { headers: header.headers })
  }

}
