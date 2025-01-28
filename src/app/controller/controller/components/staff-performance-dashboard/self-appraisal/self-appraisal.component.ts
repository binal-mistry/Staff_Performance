import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-self-appraisal',
  templateUrl: './self-appraisal.component.html',
  styleUrls: ['./self-appraisal.component.scss']
})
export class SelfAppraisalComponent implements OnInit {
  @Input() SelectedOfficerData: any;

  userid: any;
  roleid: any;
  public selfAppraisalReportForm: FormGroup = new FormGroup({});

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService) {
    this.userid = this.loginService.currentUserSubject.value.id;
      this.roleid = this.loginService.currentUserSubject.value.role_id;
   }

  ngOnInit() {
    console.log(this.SelectedOfficerData);
    this.buildSelfAppraisalForm();
    this.getSelfAppraisalReportDetail();
  }
  buildSelfAppraisalForm(){
    this.selfAppraisalReportForm = new FormGroup({
      id: new FormControl(null),
      taskdescription: new FormControl(null, Validators.required),
      taskallocateperiod: new FormControl(null, [Validators.required]),
      importantworkperiod: new FormControl(null, [Validators.required]),
      difficultiesfaced: new FormControl(null, [Validators.required]),
      areaofrequiredtraining: new FormControl(null, [Validators.required]),
      assetsliabilitystatement: new FormControl(null, [Validators.required]),
      date: new FormControl(null, [Validators.required]),
      place: new FormControl(null, [Validators.required]),
      signature: new FormControl(null, [Validators.required]),
      dateofsubmission: new FormControl(null, [Validators.required])
    });
  }

  getSelfAppraisalReportDetail(){
    let obj={
     // userid: this.userid,
      employeeid: this.SelectedOfficerData?.id
     }
     this.staffPerformanceDashboardService.getSelfAppraisalReportDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRptDetail = JSON.parse(result.Data);
          this.selfAppraisalReportForm.patchValue({
            id: appraisalRptDetail[0].id,
            taskdescription: appraisalRptDetail[0].taskdescription,
            taskallocateperiod: appraisalRptDetail[0].taskallocateperiod,
            importantworkperiod: appraisalRptDetail[0].importantworkperiod,
            difficultiesfaced: appraisalRptDetail[0].difficultiesfaced,
            areaofrequiredtraining: appraisalRptDetail[0].areaofrequiredtraining,
            assetsliabilitystatement: appraisalRptDetail[0].assetsliabilitystatement,
            date: new Date(appraisalRptDetail[0].date),
            place: appraisalRptDetail[0].place,
            signature: appraisalRptDetail[0].signature,
            dateofsubmission: new Date(appraisalRptDetail[0].dateofsubmission)
          })
        }
      }
    });
  }
  SaveDraftDetail(){
     let obj={
      SelfAppraisalReportData: this.selfAppraisalReportForm.value,
      userid: this.userid,
      employeeid: this.SelectedOfficerData.id
     }
     this.staffPerformanceDashboardService.saveSelfAppraisalReportDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.toastr.success("Selft Appraisal Detail Save Successfully","Success");
        }
      }
    });
  }

  RevertSelfAppraisalReportDetail(){

  }
  forwardSelfAppraisalReportData(){

  }
}
