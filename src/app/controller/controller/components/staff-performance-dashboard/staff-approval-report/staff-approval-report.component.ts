import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { first } from 'rxjs';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';

@Component({
  selector: 'app-staff-approval-report',
  templateUrl: './staff-approval-report.component.html',
  styleUrls: ['./staff-approval-report.component.scss']
})
export class StaffApprovalReportComponent implements OnInit {

  gridData: any[] = [];
  divisionId:any;
  userid:any;

  constructor( private router: Router,
     private loginService: LoginService,
     private staffPerformanceDashboardService: StaffPerformanceDashboardService,
  ) { 
    this.userid = this.loginService.currentUserSubject.value.id;
  }

  ngOnInit(): void {
    this.getDJDADetail();
  }

  getStaffApprovalReport(){
     let obj = {
          check:1,
          division_id: this.divisionId,
        }
        this.staffPerformanceDashboardService.getStaffApprovalReport(obj).pipe(first()).subscribe((result: any) => {
          if (result) {
            if (JSON.parse(result.Data).length > 0) {
              var appraisalRptDetail = JSON.parse(result.Data);
              this.gridData = appraisalRptDetail;}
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

  Back(){
    this.router.navigate([`/controller/order-detail`]);
  }
}
