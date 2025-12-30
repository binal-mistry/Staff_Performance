import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { first, from } from 'rxjs';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { aggregateBy, AggregateDescriptor } from '@progress/kendo-data-query';
import { OfficeLevel, Roles } from 'src/app/core/enums/enums';

@Component({
  selector: 'app-staff-approval-report',
  templateUrl: './staff-approval-report.component.html',
  styleUrls: ['./staff-approval-report.component.scss']
})
export class StaffApprovalReportComponent implements OnInit {

  gridData: any[] = [];
  divisionId:any;
  userid:any;
  financialYearList: any[] = [];
  divisionList: any[] = [];
  selectedFinancialYear:any;
  fromDate:any; 
  toDate:any;
 
  public aggregates: AggregateDescriptor[] = [
    { field: "aa_as_count", aggregate: "sum" },
    { field: "actualfield_count", aggregate: "sum" },
    { field: "available_mahakrishi_count", aggregate: "sum" },
    { field: "pending_establishment_officer_count", aggregate: "sum" },
    { field: "completed_establishment_officer_count", aggregate: "sum" },
    { field: "pending_aa_as_count", aggregate: "sum" },
    { field: "completed_aa_as_count", aggregate: "sum" },
    { field: "pending_reporting_officer_count", aggregate: "sum" },
    { field: "completed_reporting_officer_count", aggregate: "sum" },
    { field: "pending_reviewing_officer_count", aggregate: "sum" },
    { field: "completed_reviewing_officer_count", aggregate: "sum" },
    { field: "pending_cr_disclosed_count", aggregate: "sum" },
    { field: "completed_cr_disclosed_count", aggregate: "sum" },
    { field: "pending_cr_accepted_rejected_count", aggregate: "sum" },
    { field: "completed_cr_accepted_rejected_count", aggregate: "sum" },
    { field: "pending_accepted_cr_closed_count", aggregate: "sum" },
    { field: "completed_accepted_cr_closed_count", aggregate: "sum" },
    { field: "pending_ask_explanation_djda_count", aggregate: "sum" },
    { field: "completed_ask_explanation_djda_count", aggregate: "sum" },
    { field: "pending_cao_explanation_count", aggregate: "sum" },
    { field: "completed_cao_explanation_count", aggregate: "sum" },
    { field: "pending_tao_explanation_count", aggregate: "sum" },
    { field: "completed_tao_explanation_count", aggregate: "sum" },
    { field: "pending_continue_modified_count", aggregate: "sum" },
    { field: "completed_continue_modified_count", aggregate: "sum" },
    { field: "pending_rejected_cr_closed_count", aggregate: "sum" },
    { field: "completed_rejected_cr_closed_count", aggregate: "sum" },
    { field: "final_cr_completed_count", aggregate: "sum" },
    { field: "achieved_count", aggregate: "average" },
  ];

  public total: any = 0;
  RoleId: any;
  Roles: any;
  officeId: any;
  OfficeLevel: any;
  constructor( private router: Router,
     private loginService: LoginService,
     private staffPerformanceDashboardService: StaffPerformanceDashboardService,
  ) { 
    this.userid = this.loginService.currentUserSubject.value.id;
    this.RoleId = this.loginService.currentUserSubject.value.role_id;
    this.Roles = Roles;
    this.officeId = this.loginService.currentUserSubject.value.office_id;
    this.OfficeLevel = OfficeLevel;

  }

  ngOnInit(): void {
    this.selectedFinancialYear = 1;
    this.getFinancialYearList();
    this.getDJDADetail();
    this.getDJDAList();

    if(this.RoleId === Roles.CAO || this.RoleId === Roles.TAO){
      this.getStaffApprovalReport();
    }
    this.getStaffApprovalReport();
  }

  getStaffApprovalReport(){
     let obj = {
          check:1,
          division_id: this.divisionId,
          financial_year: this.selectedFinancialYear,
          fromdate: this.financialYearList.find(x => x.id == this.selectedFinancialYear)?.fromdate,
          todate: this.financialYearList.find(x => x.id == this.selectedFinancialYear)?.todate,
          role_id: this.loginService.currentUserValue().role_id || null,
          office_id: this.loginService.currentUserValue().office_id || null,
          location_id: this.loginService.currentUserValue().work_location[0]?.work_location_id || null,
        }
        this.staffPerformanceDashboardService.getStaffApprovalReport(obj).pipe(first()).subscribe((result: any) => {
          if (result) {
            if (JSON.parse(result.Data).length > 0) {
              var appraisalRptDetail = JSON.parse(result.Data);
              this.gridData = appraisalRptDetail;
              this.total = aggregateBy(this.gridData, this.aggregates);
              this.totalCalculation();
            }
          }
          else {
          }
        });
  }

  getDJDADetail(){
    let obj = {
      check:2,
      userid: this.userid,
    }
    this.staffPerformanceDashboardService.getDJDADetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var DJDADetail = JSON.parse(result.Data);
          this.divisionId = DJDADetail[0].division_id;
          console.log("divisionId",this.divisionId);
          this.getStaffApprovalReport();
        }
      }
      else {
      }
    });
  }

  getDJDAList(){
    let obj = {
      check:3,
      userid: this.userid,
    }
    this.staffPerformanceDashboardService.getDJDADetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.divisionList = JSON.parse(result.Data);

          var obj = {
            id:0,
            name:'All'
          }
          this.divisionList.unshift(obj);

        }
      }
      else {
      }
    });
  }

  getFinancialYearList(){
    let obj = {
      check:4,
      userid: this.userid,
    }
    this.staffPerformanceDashboardService.getDJDADetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.financialYearList = JSON.parse(result.Data);
        }
      }
      else {
      }
    });
  }

  Back(){
    this.router.navigate([`/controller/order-detail`]);
  }

  totalCalculation(){

    var overAllTotal = {
      'district_name': 'Over All Total',
      'aa_as_count': this.total["aa_as_count"].sum,
      'actualfield_count': this.total["actualfield_count"].sum,
      'available_mahakrishi_count': this.total["available_mahakrishi_count"].sum,
      'pending_establishment_officer_count': this.total["pending_establishment_officer_count"].sum,
      'completed_establishment_officer_count': this.total["completed_establishment_officer_count"].sum,
      'pending_aa_as_count': this.total["pending_aa_as_count"].sum,
      'completed_aa_as_count': this.total["completed_aa_as_count"].sum,
      'pending_reporting_officer_count': this.total["pending_reporting_officer_count"].sum,
      'completed_reporting_officer_count': this.total["completed_reporting_officer_count"].sum,
      'pending_reviewing_officer_count': this.total["pending_reviewing_officer_count"].sum,
      'completed_reviewing_officer_count': this.total["completed_reviewing_officer_count"].sum,
      'pending_cr_disclosed_count': this.total["pending_cr_disclosed_count"].sum,
      'completed_cr_disclosed_count': this.total["completed_cr_disclosed_count"].sum,
      'pending_cr_accepted_rejected_count': this.total["pending_cr_accepted_rejected_count"].sum,
      'completed_cr_accepted_rejected_count': this.total["completed_cr_accepted_rejected_count"].sum,
      'pending_accepted_cr_closed_count': this.total["pending_accepted_cr_closed_count"].sum,
      'completed_accepted_cr_closed_count': this.total["completed_accepted_cr_closed_count"].sum,
      'pending_ask_explanation_djda_count': this.total["pending_ask_explanation_djda_count"].sum,
      'completed_ask_explanation_djda_count': this.total["completed_ask_explanation_djda_count"].sum,
      'pending_cao_explanation_count': this.total["pending_cao_explanation_count"].sum,
      'completed_cao_explanation_count': this.total["completed_cao_explanation_count"].sum,
      'pending_tao_explanation_count': this.total["pending_tao_explanation_count"].sum,
      'completed_tao_explanation_count': this.total["completed_tao_explanation_count"].sum,
      'pending_continue_modified_count': this.total["pending_continue_modified_count"].sum,
      'completed_continue_modified_count': this.total["completed_continue_modified_count"].sum,
      'pending_rejected_cr_closed_count': this.total["pending_rejected_cr_closed_count"].sum,
      'completed_rejected_cr_closed_count': this.total["completed_rejected_cr_closed_count"].sum,
      'final_cr_completed_count': this.total["final_cr_completed_count"].sum,
      'achieved_count': parseFloat(Number(this.total["achieved_count"].average).toFixed(2)),
    }
    this.gridData.unshift(overAllTotal);
  }

  
}
