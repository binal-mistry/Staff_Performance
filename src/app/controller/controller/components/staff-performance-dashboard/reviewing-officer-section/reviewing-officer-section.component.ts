import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-reviewing-officer-section',
  templateUrl: './reviewing-officer-section.component.html',
  styleUrls: ['./reviewing-officer-section.component.scss']
})
export class ReviewingOfficerSectionComponent implements OnInit {
  @Input() SelectedOfficerData: any;

  userid: any;
  roleid: any;
  public reviewingOfficerForm: FormGroup = new FormGroup({});

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService) { 
      this.userid = this.loginService.currentUserSubject.value.id;
      this.roleid = this.loginService.currentUserSubject.value.role_id;
    }

  ngOnInit() {
    this.buildReviewingOfficerForm();
    this.setupCalculations();
    this.getReviewingOfficerDetail();
  }

  buildReviewingOfficerForm(){
    this.reviewingOfficerForm = new FormGroup({
      id: new FormControl(null),
      isreprotingofficerworkdone: new FormControl(null, Validators.required),
      opiniondetailsandreason: new FormControl(null, [Validators.required]),
      overallassessment: new FormControl(null, [Validators.required]),
      overallgradation: new FormControl(null, [Validators.required]),
      date: new FormControl(null, [Validators.required]),
      place: new FormControl(null, [Validators.required]),
      signature: new FormControl(null, [Validators.required]),
     // workaccomplishmentreportingofficer: new FormControl(null, [Validators.required]),
      workaccomplishmentreviewingofficer: new FormControl(null, [Validators.required]),
     // qualityoutputreportingofficer: new FormControl(null, [Validators.required]),
      qualityoutputreviewingofficer: new FormControl(null, [Validators.required]),
     // exceptionalworkreportingofficer: new FormControl(null, [Validators.required]),
      exceptionalworkreviewingofficer: new FormControl(null, [Validators.required]),
     // avggradationreportingofficer: new FormControl(null, [Validators.required]),
      avggradationreviewingofficer: new FormControl(null, [Validators.required]),
     // personalattrreportingofficer: new FormControl(null, [Validators.required]),
    //  personalattrreviewingofficer: new FormControl(null, [Validators.required]),
     // workattrreportingofficer: new FormControl(null, [Validators.required]),
      workattrreviewingofficer: new FormControl(null, [Validators.required]),
     // reportingofficerresponsibility: new FormControl(null, [Validators.required]),
      reviewingofficerresponsibility: new FormControl(null, [Validators.required]),
     // overallbearingreportingofficer: new FormControl(null, [Validators.required]),
      overallbearingreviewingofficer: new FormControl(null, [Validators.required]),
     // emontionalstabilityreportingofficer: new FormControl(null, [Validators.required]),
      emontionalstabilityreviewingofficer: new FormControl(null, [Validators.required]),
     // communicationskillreportingofficer: new FormControl(null, [Validators.required]),
      communicationskillreviewingofficer: new FormControl(null, [Validators.required]),
     // workcapacityreportingofficer: new FormControl(null, [Validators.required]),
      workcapacityreviewingofficer: new FormControl(null, [Validators.required]),
     // avgpersonalgradationreportingofficer: new FormControl(null, [Validators.required]),
      avgpersonalgradationreviewingofficer: new FormControl(null, [Validators.required]),
      //knowledgeofreportingofficer: new FormControl(null, [Validators.required]),
      knowledgeofreviewingofficer: new FormControl(null, [Validators.required]),
     // stratergicplanningreportingofficer: new FormControl(null, [Validators.required]),
      stratergicplanningreviewingofficer: new FormControl(null, [Validators.required]),
     // decisionabilityreportingofficer: new FormControl(null, [Validators.required]),
      decisionabilityreviewingofficer: new FormControl(null, [Validators.required]),
     // initiativereportingofficer: new FormControl(null, [Validators.required]),
      initiativereviewingofficer: new FormControl(null, [Validators.required]),
     // coordinationabilityreportingofficer: new FormControl(null, [Validators.required]),
      coordinationabilityreviewingofficer: new FormControl(null, [Validators.required]),
      //efficiencyavggradationreportingofficer: new FormControl(null, [Validators.required]),
      efficiencyavggradationreviewingofficer: new FormControl(null, [Validators.required])
    });
  }

  getReviewingOfficerDetail(){
    let obj={
     // userid: this.userid,
      employeeid: this.SelectedOfficerData?.id
     }
     this.staffPerformanceDashboardService.getReviewingOfficerDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRepotDetail = JSON.parse(result.Data);
          this.reviewingOfficerForm.patchValue({
            id: appraisalRepotDetail[0].id,
            isreprotingofficerworkdone: appraisalRepotDetail[0].isreprotingofficerworkdone === true ? "true" : "false",
            opiniondetailsandreason: appraisalRepotDetail[0].opiniondetailsandreason,
            overallassessment: appraisalRepotDetail[0].overallassessment,
            overallgradation: appraisalRepotDetail[0].overallgradation,
            date: new Date(appraisalRepotDetail[0].date),
            place: appraisalRepotDetail[0].place,
            signature: appraisalRepotDetail[0].signature,
            workaccomplishmentreviewingofficer: appraisalRepotDetail[0].workaccomplishmentreviewingofficer.toString(),
            qualityoutputreviewingofficer: appraisalRepotDetail[0].qualityoutputreviewingofficer.toString(),
            exceptionalworkreviewingofficer: appraisalRepotDetail[0].exceptionalworkreviewingofficer.toString(),
            avggradationreviewingofficer: appraisalRepotDetail[0].avggradationreviewingofficer.toString(),
            workattrreviewingofficer: appraisalRepotDetail[0].workattrreviewingofficer.toString(),
            reviewingofficerresponsibility: appraisalRepotDetail[0].reviewingofficerresponsibility.toString(),
            overallbearingreviewingofficer: appraisalRepotDetail[0].overallbearingreviewingofficer.toString(),
            emontionalstabilityreviewingofficer: appraisalRepotDetail[0].emontionalstabilityreviewingofficer.toString(),
            communicationskillreviewingofficer: appraisalRepotDetail[0].communicationskillreviewingofficer.toString(),
            workcapacityreviewingofficer: appraisalRepotDetail[0].workcapacityreviewingofficer.toString(),
            avgpersonalgradationreviewingofficer: appraisalRepotDetail[0].avgpersonalgradationreviewingofficer.toString(),
            knowledgeofreviewingofficer: appraisalRepotDetail[0].knowledgeofreviewingofficer.toString(),
            stratergicplanningreviewingofficer: appraisalRepotDetail[0].stratergicplanningreviewingofficer.toString(),
            decisionabilityreviewingofficer: appraisalRepotDetail[0].decisionabilityreviewingofficer.toString(),
            initiativereviewingofficer: appraisalRepotDetail[0].initiativereviewingofficer.toString(),
            coordinationabilityreviewingofficer: appraisalRepotDetail[0].coordinationabilityreviewingofficer.toString(),
            efficiencyavggradationreviewingofficer : appraisalRepotDetail[0].efficiencyavggradationreviewingofficer.toString()
          })
        }
      }
    });
  }

  SaveDraftDetail(){
    let obj={
      ReviewingOfficerData: this.reviewingOfficerForm.value,
      userid: this.userid,
      employeeid: this.SelectedOfficerData?.id
     }
     this.staffPerformanceDashboardService.saveReviewingOfficerDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.toastr.success("Reviewing Officer Detail Save Successfully","Success");
        }
      }
    });
  }
  forwardReviewingOfficerData(){

  }
  RevertReviewingDetail(){

  }
  setupCalculations() {
    this.reviewingOfficerForm.get('workaccomplishmentreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('qualityoutputreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('exceptionalworkreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 

    this.reviewingOfficerForm.get('workattrreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('reviewingofficerresponsibility').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('overallbearingreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('emontionalstabilityreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('communicationskillreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('workcapacityreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 

    this.reviewingOfficerForm.get('knowledgeofreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('stratergicplanningreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('decisionabilityreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('initiativereviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('coordinationabilityreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 

  }
  calculateavggradation() {
    const workaccomplishval = parseInt(this.reviewingOfficerForm.get('workaccomplishmentreviewingofficer').value) || 0; 
    const qualityoutputval = parseInt(this.reviewingOfficerForm.get('qualityoutputreviewingofficer').value) || 0; 
    const exceptionalworkval = parseInt(this.reviewingOfficerForm.get('exceptionalworkreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('avggradationreviewingofficer').setValue(workaccomplishval + qualityoutputval + exceptionalworkval, { emitEvent: false });

    const workattributeval = parseInt(this.reviewingOfficerForm.get('workattrreviewingofficer').value) || 0; 
    const responsibilityval = parseInt(this.reviewingOfficerForm.get('reviewingofficerresponsibility').value) || 0; 
    const overallbearingval = parseInt(this.reviewingOfficerForm.get('overallbearingreviewingofficer').value) || 0; 
    const emotinalstabilityval = parseInt(this.reviewingOfficerForm.get('emontionalstabilityreviewingofficer').value) || 0; 
    const communicationskillval = parseInt(this.reviewingOfficerForm.get('communicationskillreviewingofficer').value) || 0; 
    const workcapacityval = parseInt(this.reviewingOfficerForm.get('workcapacityreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('avgpersonalgradationreviewingofficer').setValue(workattributeval + responsibilityval + overallbearingval + emotinalstabilityval + communicationskillval + workcapacityval, { emitEvent: false });

    const knowledgeval = parseInt(this.reviewingOfficerForm.get('knowledgeofreviewingofficer').value) || 0; 
    const stratergicval = parseInt(this.reviewingOfficerForm.get('stratergicplanningreviewingofficer').value) || 0; 
    const decisionabilityval = parseInt(this.reviewingOfficerForm.get('decisionabilityreviewingofficer').value) || 0; 
    const initiativeval = parseInt(this.reviewingOfficerForm.get('initiativereviewingofficer').value) || 0; 
    const coordinationabilityval = parseInt(this.reviewingOfficerForm.get('coordinationabilityreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').setValue(knowledgeval + stratergicval + decisionabilityval + initiativeval + coordinationabilityval, { emitEvent: false });
  
    const overallgradationval = (parseInt(this.reviewingOfficerForm.get('avggradationreviewingofficer').value) * 4 + 
                             parseInt(this.reviewingOfficerForm.get('avgpersonalgradationreviewingofficer').value) * 3 + 
                             parseInt(this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').value) * 3) / 100 ; 
    this.reviewingOfficerForm.get('overallgradation').setValue(overallgradationval, { emitEvent: false });
  }
  notallowsspace(event: any): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    // if ((event.charCode > 64 && event.charCode < 91) || (event.charCode > 96 && event.charCode < 123) || (event.charCode == 32)) {----Allowed Space Jay---
    if (charCode !== 32) {//not allow space
      return true;
    } else { return false; }
  }

  numberOnly(event: any): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }
}
