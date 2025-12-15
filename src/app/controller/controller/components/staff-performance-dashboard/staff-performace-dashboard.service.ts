
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { OfficerParams, RoleLocationModel } from '../../../../core/models/UserModels';// '../models/UserModels';
import { environment } from '../../../../../environments/environment';// 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})

export class StaffPerformanceDashboardService {

  constructor(public http: HttpClient) { }

  private AgriAssistanceSupervisorDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetAgriAssistanceSupervisorDetail';
  private reportingOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetReportingOfficerDetail';
  private reviewingOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetReviewingOfficerDetail';
  private djdaOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetDJDAOfficerDetail';
  private dropdownData: string = environment.StaffPerformanceUrl + 'Establishment/GetDropDownList';
  private targetAndAchievedDetailsUrl: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/GetTargetAndAchievedDetails';
  private targetAndAchievedDetailsUrlNew: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/GetTargetAndAchievedDetailsNew';
  private saveTargetAndAchievedDetailsUrl: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/SaveTargetAndAchievedDetails';
  private saveTargetAndAchievedDetailsUrlNew: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/SaveTargetAndAchievedDetailsNew';
  private saveEstablishmentUrl: string = environment.StaffPerformanceUrl + 'Establishment/SaveEstablishmentSectionDetail';
  private saveDiscloseDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/SaveDiscloseDetail';
  private saveCloseDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/SaveCloseDetail';
  private approveOrRejectCRDetailByAAorASUrl: string = environment.StaffPerformanceUrl + 'SelfAppraisalReport/ApproveOrRejectCRDetailByAAorAS';
  private saveRejectCRDetailByTAOorDJDAUrl: string = environment.StaffPerformanceUrl + 'ReviewingOfficer/SaveRejectCRDetailByTAOorDJDA';
  private saveRejectCRDetailByCAOUrl: string = environment.StaffPerformanceUrl + 'ReportingOfficer/SaveRejectCRDetailByCAO';
  private getEstablishmentDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetEstablishmentSectionDetail';
  private getEstablishmentLeaveDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetEstablishmentLeaveDetail';
  private getEstablishmentTrainingDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetEstablishmentTrainingDetail';

  private getSelfAppraisalDetailUrl: string = environment.StaffPerformanceUrl + 'SelfAppraisalReport/GetSelfAppraisalReportDetail';
  private saveSelfAppraisalReportDetailUrl: string = environment.StaffPerformanceUrl + 'SelfAppraisalReport/SaveAppraisalReportDetail';
  
  private getReviewingOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'ReviewingOfficer/GetReviewingOfficerDetail';
  private saveReviewingOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'ReviewingOfficer/SaveReviewingOfficerDetail';

  private saveReportingOfficerDetailUrl: string = environment.StaffPerformanceUrl + 'ReportingOfficer/SaveReportingOfficerDetail';
  private getWorkCompletionDetailsUrl: string = environment.StaffPerformanceUrl + 'ReportingOfficer/GetWorkCompletionDetails';
  private getReportingofficerDetailsUrl: string = environment.StaffPerformanceUrl + 'ReportingOfficer/GetReportingofficerDetails';

  private getFormListUrl: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/GetFormList';

  private getWorkDurationUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetWorkDurationList';
  private getCRStatusDetailsUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetCRStatusDetails';
  private getSaveForwardFormDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/SaveForwardFormDetail';
  private saveCRStatusDetails: string = environment.StaffPerformanceUrl + 'Establishment/SaveCRStatusDetails';

  private getReportingOfficerListUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetReportingOfficerList';
  private getReviewingOfficerListUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetReviewingOfficerList';

  private saveNinetyDaysUrl: string = environment.StaffPerformanceUrl + 'Establishment/SaveNinetyDaysDetail';
  private getNinetyDaysDetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetNinetyDaysDetail';

  private getDJDADetailUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetDJDADetail';
  private getStaffApprovalReportUrl: string = environment.StaffPerformanceUrl + 'Establishment/GetStaffApprovalReportData';

  private getschemelisturl: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/GetSchemeList';
 
  GetAgriAssistanceSupervisorDetail(data: OfficerParams){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.AgriAssistanceSupervisorDetailUrl, body, { headers: header.headers })
  }
  
  GetReportingOfficerDetail(data: OfficerParams){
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
  GetReviewingOfficerDetail(data: OfficerParams){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.reviewingOfficerDetailUrl, body, { headers: header.headers })
  }

  GetDJDAOfficerDetail(data: OfficerParams){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.djdaOfficerDetailUrl, body, { headers: header.headers })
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

  GetFormList(data: any) {
    const body = JSON.stringify({
      employeeId: data.employeeId,
      role_id: data.role_id,
      workDurationId: data.workDurationId
    });
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    };
    return this.http.post(this.getFormListUrl, body, { headers: header.headers });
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

  GetTargetAndAchievedDetailsNew(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.targetAndAchievedDetailsUrlNew, body, { headers: header.headers })
  }

  SaveForwardFormDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getSaveForwardFormDetailUrl, body, { headers: header.headers })
  }
  
  SaveCRStatusDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.saveCRStatusDetails, body, { headers: header.headers })
  }

  SaveTargetAndAchievedDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.saveTargetAndAchievedDetailsUrl, body, { headers: header.headers })
  }

  SaveTargetAndAchievedDetailsNew(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.saveTargetAndAchievedDetailsUrlNew, body, { headers: header.headers })
  }

  getEstablishmentDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getEstablishmentDetailUrl, body, { headers: header.headers })
  }
  
  saveEstablishmentDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveEstablishmentUrl, body, { headers: header.headers })
  }
  SaveDiscloseDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveDiscloseDetailUrl, body, { headers: header.headers })
  }
  
  SaveCloseDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveCloseDetailUrl, body, { headers: header.headers })
  }

  ApproveOrRejectCRDetailByAAorAS(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.approveOrRejectCRDetailByAAorASUrl, body, { headers: header.headers })
  }
  
  SaveRejectCRDetailByTAOorDJDA(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveRejectCRDetailByTAOorDJDAUrl, body, { headers: header.headers })
  }
  SaveRejectCRDetailByCAO(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveRejectCRDetailByCAOUrl, body, { headers: header.headers })
  }

  getEstablishmentLeaveDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getEstablishmentLeaveDetailUrl, body, { headers: header.headers })
  }
  

  getEstablishmentTrainingDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getEstablishmentTrainingDetailUrl, body, { headers: header.headers })
  }

  saveSelfAppraisalReportDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveSelfAppraisalReportDetailUrl, body, { headers: header.headers })
  }

  getSelfAppraisalReportDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getSelfAppraisalDetailUrl, body, { headers: header.headers })
  }

  saveReviewingOfficerDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveReviewingOfficerDetailUrl, body, { headers: header.headers })
  }

  getReviewingOfficerDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getReviewingOfficerDetailUrl, body, { headers: header.headers })
  }

  saveReportingOfficerDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.saveReportingOfficerDetailUrl, body, { headers: header.headers })
  }

  getWorkCompletionDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getWorkCompletionDetailsUrl, body, { headers: header.headers })
  }

  getReportingofficerDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getReportingofficerDetailsUrl, body, { headers: header.headers })
  }

  getWorkDurationDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getWorkDurationUrl, body, { headers: header.headers })
  }
  
  GetCRStatusDetails(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.getCRStatusDetailsUrl, body, { headers: header.headers })
  }

  GetReportingOfficerList(){
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.get(this.getReportingOfficerListUrl, { headers: header.headers })
  }

  GetReviewingOfficerList(){
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.get(this.getReviewingOfficerListUrl, { headers: header.headers })
  }

  saveNinetyDaysDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.saveNinetyDaysUrl, body, { headers: header.headers })
  }

  getNinetyDaysDetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getNinetyDaysDetailUrl, body, { headers: header.headers })
  }

  getDJDADetail(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getDJDADetailUrl, body, { headers: header.headers })
  }

  getStaffApprovalReport(data:any){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getStaffApprovalReportUrl, body, { headers: header.headers })
  }

  GetSchemeList(data: OfficerParams){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          'Content-Type': 'application/json'
        })
    }
    return this.http.post(this.getschemelisturl, body, { headers: header.headers })
  }
}
