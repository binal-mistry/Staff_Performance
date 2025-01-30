import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { Status } from 'src/app/core/enums/enums';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-reviewing-officer-section',
  templateUrl: './reviewing-officer-section.component.html',
  styleUrls: ['./reviewing-officer-section.component.scss']
})
export class ReviewingOfficerSectionComponent implements OnInit {
  @Input() SelectedOfficerData: any;
  @Input() activeFormId!: number;

  userid: any;
  roleid: any;
  EmployeeId: any;
  WorkDurationId: any;

  public reviewingOfficerForm: FormGroup = new FormGroup({});

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private route: ActivatedRoute,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService) { 
      this.userid = this.loginService.currentUserSubject.value.id;
      this.roleid = this.loginService.currentUserSubject.value.role_id;
    }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      }
    });
    this.GetWorkDurationDetail();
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
      employeeid: this.SelectedOfficerData != undefined && this.SelectedOfficerData.id > 0 ? this.SelectedOfficerData.id : this.userid,
      workdurationid: this.WorkDurationId 
    }
     this.staffPerformanceDashboardService.getReviewingOfficerDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRepotDetail = JSON.parse(result.Data);
          this.reviewingOfficerForm.patchValue({
            id: appraisalRepotDetail[0].id,
            isreprotingofficerworkdone: appraisalRepotDetail[0].isreprotingofficerworkdone === true ? "true" : "false",
            opiniondetailsandreason: appraisalRepotDetail[0].opiniondetailsandreason != null ? appraisalRepotDetail[0].opiniondetailsandreason : null,
            overallassessment: appraisalRepotDetail[0].overallassessment != null ? appraisalRepotDetail[0].overallassessment.toString() : null,
            overallgradation: appraisalRepotDetail[0].overallgradation != null ? appraisalRepotDetail[0].overallgradation.toString() : null,
            date: new Date(appraisalRepotDetail[0].date),
            place: appraisalRepotDetail[0].place,
            signature: appraisalRepotDetail[0].signature,
            workaccomplishmentreviewingofficer: appraisalRepotDetail[0]?.remainingmarks != null ? appraisalRepotDetail[0]?.remainingmarks.toString() : null,
            qualityoutputreviewingofficer: appraisalRepotDetail[0].reviewinginnovativeavg != null ? appraisalRepotDetail[0]?.reviewinginnovativeavg.toString() : null,
            exceptionalworkreviewingofficer: appraisalRepotDetail[0].reviewingqualityavg != null ? appraisalRepotDetail[0]?.reviewingqualityavg.toString() : null,
            avggradationreviewingofficer: appraisalRepotDetail[0].avggradationreviewingofficer != null ? appraisalRepotDetail[0].avggradationreviewingofficer.toString()  : null,
            workattrreviewingofficer: appraisalRepotDetail[0].workattrreviewingofficer != null ? appraisalRepotDetail[0].workattrreviewingofficer.toString() : null,
            reviewingofficerresponsibility: appraisalRepotDetail[0].reviewingofficerresponsibility != null ? appraisalRepotDetail[0].reviewingofficerresponsibility.toString() : null,
            overallbearingreviewingofficer: appraisalRepotDetail[0].overallbearingreviewingofficer != null ? appraisalRepotDetail[0].overallbearingreviewingofficer.toString() : null,
            emontionalstabilityreviewingofficer: appraisalRepotDetail[0].emontionalstabilityreviewingofficer != null ? appraisalRepotDetail[0].emontionalstabilityreviewingofficer.toString() : null,
            communicationskillreviewingofficer: appraisalRepotDetail[0].communicationskillreviewingofficer != null ? appraisalRepotDetail[0].communicationskillreviewingofficer.toString() : null,
            workcapacityreviewingofficer: appraisalRepotDetail[0].workcapacityreviewingofficer != null ? appraisalRepotDetail[0].workcapacityreviewingofficer.toString() : null,
            avgpersonalgradationreviewingofficer: appraisalRepotDetail[0].avgpersonalgradationreviewingofficer != null ? appraisalRepotDetail[0].avgpersonalgradationreviewingofficer.toString() : null,
            knowledgeofreviewingofficer: appraisalRepotDetail[0].knowledgeofreviewingofficer != null ? appraisalRepotDetail[0].knowledgeofreviewingofficer.toString() : null,
            stratergicplanningreviewingofficer: appraisalRepotDetail[0].stratergicplanningreviewingofficer != null ? appraisalRepotDetail[0].stratergicplanningreviewingofficer.toString() : null,
            decisionabilityreviewingofficer: appraisalRepotDetail[0].decisionabilityreviewingofficer != null ? appraisalRepotDetail[0].decisionabilityreviewingofficer.toString() : null,
            initiativereviewingofficer: appraisalRepotDetail[0].initiativereviewingofficer != null ? appraisalRepotDetail[0].initiativereviewingofficer.toString() : null,
            coordinationabilityreviewingofficer: appraisalRepotDetail[0].coordinationabilityreviewingofficer != null ? appraisalRepotDetail[0].coordinationabilityreviewingofficer.toString() : null,
            efficiencyavggradationreviewingofficer : appraisalRepotDetail[0].efficiencyavggradationreviewingofficer != null ? appraisalRepotDetail[0].efficiencyavggradationreviewingofficer.toString() : null
          })
        }
      }
    });
  }

  SaveDraftDetail(){
    if(this.WorkDurationId == null){
       this.toastr.error("Please Select Duration", "Error");
       return;
    }
    
    let obj={
      ReviewingOfficerData: this.reviewingOfficerForm.value,
      userid: this.userid,
      employeeid: this.SelectedOfficerData?.id,
      workdurationid: this.WorkDurationId
     }
     this.staffPerformanceDashboardService.saveReviewingOfficerDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.reviewingOfficerForm.reset();
          this.WorkDurationId = null;
          this.GetWorkDurationDetail();
          this.getReviewingOfficerDetail();
          this.setupCalculations();
          
          this.toastr.success("Reviewing Officer Detail Save Successfully","Success");
        }
      }
    });
  }
  async forwardReviewingOfficerData(){
    this.SaveDraftDetail();
    const obj = {
        employeeid:this.EmployeeId,
        formid:this.activeFormId,
        workdurationid:this.WorkDurationId,
        statusid: Status.Submitted,
        assignedby:this.loginService.currentUserValue()?.id,
        assigneduserid: this.loginService.currentUserValue()?.id,// this.EmployeeId,
        userid:this.loginService.currentUserValue()?.id
      }

      const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
      if (result.Data[0].flag === 1) {
        this.toastr.success("Submitted successfully");
      }
  }
  async RevertReviewingDetail(){
    
    const obj = {
      employeeid:this.EmployeeId,
      formid:this.activeFormId - 1,
      workdurationid:this.WorkDurationId,
      statusid: Status.Revert,
      assignedby:this.loginService.currentUserValue()?.id,
      assigneduserid: 13376,// this.EmployeeId,
      userid:this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result.Data[0].flag === 1) {
      this.toastr.success("Reverted successfully");
    }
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
    const workaccomplishval = parseFloat(this.reviewingOfficerForm.get('workaccomplishmentreviewingofficer').value) || 0; 
    const qualityoutputval = parseFloat(this.reviewingOfficerForm.get('qualityoutputreviewingofficer').value) || 0; 
    const exceptionalworkval = parseFloat(this.reviewingOfficerForm.get('exceptionalworkreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('avggradationreviewingofficer').setValue((workaccomplishval + qualityoutputval + exceptionalworkval).toString(), { emitEvent: false });

    const workattributeval = parseInt(this.reviewingOfficerForm.get('workattrreviewingofficer').value) || 0; 
    const responsibilityval = parseInt(this.reviewingOfficerForm.get('reviewingofficerresponsibility').value) || 0; 
    const overallbearingval = parseInt(this.reviewingOfficerForm.get('overallbearingreviewingofficer').value) || 0; 
    const emotinalstabilityval = parseInt(this.reviewingOfficerForm.get('emontionalstabilityreviewingofficer').value) || 0; 
    const communicationskillval = parseInt(this.reviewingOfficerForm.get('communicationskillreviewingofficer').value) || 0; 
    const workcapacityval = parseInt(this.reviewingOfficerForm.get('workcapacityreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('avgpersonalgradationreviewingofficer').setValue(((workattributeval + responsibilityval + overallbearingval + emotinalstabilityval + communicationskillval + workcapacityval)/6).toString(), { emitEvent: false });

    const knowledgeval = parseInt(this.reviewingOfficerForm.get('knowledgeofreviewingofficer').value) || 0; 
    const stratergicval = parseInt(this.reviewingOfficerForm.get('stratergicplanningreviewingofficer').value) || 0; 
    const decisionabilityval = parseInt(this.reviewingOfficerForm.get('decisionabilityreviewingofficer').value) || 0; 
    const initiativeval = parseInt(this.reviewingOfficerForm.get('initiativereviewingofficer').value) || 0; 
    const coordinationabilityval = parseInt(this.reviewingOfficerForm.get('coordinationabilityreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').setValue(((knowledgeval + stratergicval + decisionabilityval + initiativeval + coordinationabilityval)/5).toString(), { emitEvent: false });
  
    const overallgradationval = (parseInt(this.reviewingOfficerForm.get('avggradationreviewingofficer').value) * 4 + 
                             parseInt(this.reviewingOfficerForm.get('avgpersonalgradationreviewingofficer').value) * 3 + 
                             parseInt(this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').value) * 3) / 100 ; 
    this.reviewingOfficerForm.get('overallgradation').setValue(overallgradationval.toFixed(2).toString(), { emitEvent: false });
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

  onWorkDurationChange(id:any){
    this.WorkDurationId = id;
    this.setupCalculations();
    this.getReviewingOfficerDetail();
  }

  workDurationLst:any;
  selectedDuration: any;

  GetWorkDurationDetail(){
    let obj={
      employeeid:  this.EmployeeId,
      formid: this.activeFormId
    }
     this.staffPerformanceDashboardService.getWorkDurationDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        this.workDurationLst = JSON.parse(result.Data);
      }
    });
  }
}
