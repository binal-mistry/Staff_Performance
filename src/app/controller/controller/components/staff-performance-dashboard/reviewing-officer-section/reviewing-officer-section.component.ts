import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { Forms, OfficeLevel, Roles, Status } from 'src/app/core/enums/enums';
import { firstValueFrom } from 'rxjs';
import { PdfService } from '../../../../../core/services/pdf.service';
import { NgxSpinnerService } from 'ngx-spinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { environment } from 'src/environments/environment';
import { SuccessEvent } from '@progress/kendo-angular-upload';
import { DialogRef } from '@progress/kendo-angular-dialog';
import { OutputDialog } from 'src/app/core/models/UserModels';
import { DialogService } from '@progress/kendo-angular-dialog';
import { TargetAndAchievedData, TargetAndAchievedModel } from 'src/app/core/models/target-achieved-models';

@Component({
  selector: 'app-reviewing-officer-section',
  templateUrl: './reviewing-officer-section.component.html',
  styleUrls: ['./reviewing-officer-section.component.scss']
})
export class ReviewingOfficerSectionComponent implements OnInit {

  uploadSaveUrl = `${environment.StaffPerformanceUrl}PerformanceAppraisal/UploadAttchments`;
  uploadRemoveUrl = "removeUrl";

  @Input() SelectedOfficerData: any;
  @Input() activeFormId!: number;
  @Output() workDurationChange = new EventEmitter<any>();

  userid: any;
  roleid: any;
  EmployeeId: any;
  WorkDurationId: any;

  public reviewingOfficerForm: FormGroup = new FormGroup({});

  AgriAssistanceSupervisorDetail: any = [];
  ReportingOfficerData: any = [];
  ReportingOfficerObj: any;
  FromDate:any;
  ToDate:any;
  isLessthenNinetyDays: boolean = false;

  isClosed: boolean = false;
  isDisclose: boolean = false;
  isApproved: boolean = false;
  isRejected: boolean = false;
  isExplained: boolean = false;
  isModified: boolean = false;
  isRechecked: boolean = false;
  isExplanationRequested: boolean = false;
  isCAOExplanationSubmitted: boolean = false;
  isTAOExplanationSubmitted: boolean = false;

  taoRejectForm: FormGroup = new FormGroup({
    taoreason: new FormControl('', Validators.required),
    taoexplanationfile: new FormControl(null, Validators.required)
  });

  FileName: any;
  TAOExplanationFileName: any;
  oparation: any;
  removefilename: string;
  DJDAOfficerData: any;
  OfficeLevel: typeof OfficeLevel;
  officeId: number;
  ReviewingOfficerData: any;
  Roles: typeof Roles;
  isSubmitAndForwardVisible: boolean = false; // Flag to control button visibility
  CRStatusDetails: any;
  TargetAndAchievedDetails: TargetAndAchievedData;

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private route: ActivatedRoute,
    private pdfService: PdfService,
    private router: Router,
    private spinner: NgxSpinnerService,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService,
    private dialogService: DialogService) { 
      this.userid = this.loginService.currentUserSubject.value.id;
      this.roleid = this.loginService.currentUserSubject.value.role_id;
      this.officeId = this.loginService.currentUserSubject.value.office_id;

      this.buildReviewingOfficerForm();
      this.Roles = Roles;
      this.OfficeLevel = OfficeLevel;
    }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      }
    });
    this.InitializeComponent();
  }

  async InitializeComponent(){
    await this.GetAgriAssistanceSupervisorDetail();
    await this.getReportingOfficerDetail();
    await this.getDJDAOfficerDetail();
    this.GetWorkDurationDetail();
    this.setupCalculations();
    this.getReviewingOfficerDetail();
    this.getSelfAppraisalReportDetail();
  }

    buildReviewingOfficerForm(){
      this.reviewingOfficerForm = new FormGroup({
        id: new FormControl(null),
        isreprotingofficerworkdone: new FormControl(null, Validators.required),
        opiniondetailsandreason: new FormControl(null, [Validators.required]),
        overallassessment: new FormControl(null, [Validators.required]),
        overallgradation: new FormControl(null, [Validators.required]),
        date: new FormControl(new Date(), [Validators.required]),
        place: new FormControl(null, [Validators.required]),
        signature: new FormControl(null, [Validators.required]),
        workaccomplishmentreviewingofficer: new FormControl(null, [Validators.required]),
        qualityoutputreviewingofficer: new FormControl(null, [Validators.required]),
        exceptionalworkreviewingofficer: new FormControl(null, [Validators.required]),
        avggradationreviewingofficer: new FormControl(null, [Validators.required]),
        workattrreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        reviewingofficerresponsibility: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        overallbearingreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        emontionalstabilityreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        communicationskillreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        workcapacityreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        avgpersonalgradationreviewingofficer: new FormControl(null, [Validators.required]),
        knowledgeofreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        stratergicplanningreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        decisionabilityreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        initiativereviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        coordinationabilityreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        professionalstandedreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        leadershipqualitiesreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
        efficiencyavggradationreviewingofficer: new FormControl(null, [Validators.required]),
        teamworkabilityreviewingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)])
      });
    }

    async GetAgriAssistanceSupervisorDetail(){
    let obj= {
      employeeId: this.EmployeeId
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetAgriAssistanceSupervisorDetail(obj));
    if (result) {
      var AgriAssistanceSupervisorDetailData = JSON.parse(result.Data);
      this.AgriAssistanceSupervisorDetail  = AgriAssistanceSupervisorDetailData[0];
    }
  }

  async getReportingOfficerDetail(){
    let obj= {
      role_id: this.AgriAssistanceSupervisorDetail?.role_id || null,
      employeeId: this.EmployeeId
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetReportingOfficerDetail(obj));
    if (result) {
      this.ReportingOfficerData = JSON.parse(result.Data);
      this.ReportingOfficerObj = this.ReportingOfficerData[0];
    }
  }

  async GetCRStatusDetails() {
      let obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        formid: this.activeFormId,
        prevformid: Forms.ReportingForm,
        nextformid: null,
        roleid: this.roleid
      }
      const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetCRStatusDetails(obj));
      if (result) {
        this.CRStatusDetails = JSON.parse(result.Data);
        this.SetButtonVisibility();
      }
    }
    
      
  SetButtonVisibility() {
    if (this.CRStatusDetails[0]?.prevformstatus == Status.Revert) {
      this.isSubmitAndForwardVisible = false;
    }else if (this.CRStatusDetails[0]?.prevformstatus == Status.Forward && 
              (this.CRStatusDetails[0]?.currentformstatus == Status.Revert || this.CRStatusDetails[0]?.currentformstatus == null)
    ) {
      this.isSubmitAndForwardVisible = true;
    }else if (this.CRStatusDetails[0]?.currentformstatus == Status.Forward) {
      this.isSubmitAndForwardVisible = false;
    }else{
      this.isSubmitAndForwardVisible = false;
    }
    
  }
    
  getReviewingOfficerDetail(){
    let obj={
     // userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId 
    }
     this.staffPerformanceDashboardService.getReviewingOfficerDetails(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRepotDetail = JSON.parse(result.Data);
          this.reviewingOfficerForm.patchValue({
            id: appraisalRepotDetail[0].id,
            isreprotingofficerworkdone: appraisalRepotDetail[0].isreprotingofficerworkdone != null ? (appraisalRepotDetail[0].isreprotingofficerworkdone === true ? 'true' : 'false') : null,
            opiniondetailsandreason: appraisalRepotDetail[0].opiniondetailsandreason != null ? appraisalRepotDetail[0].opiniondetailsandreason : null,
            overallassessment: appraisalRepotDetail[0].overallassessment != null ? appraisalRepotDetail[0].overallassessment.toString() : null,
            overallgradation: appraisalRepotDetail[0].overallgradation != null ? appraisalRepotDetail[0].overallgradation.toString() : null,
            date: appraisalRepotDetail[0].date != null ? new Date(appraisalRepotDetail[0].date) : new Date(),
            place: appraisalRepotDetail[0].place,
            signature: appraisalRepotDetail[0].signature,
            workaccomplishmentreviewingofficer: appraisalRepotDetail[0]?.remainingmarks != null ?
                                                 (((appraisalRepotDetail[0]?.remainingmarks)*10)/80).toFixed(2).toString() : null,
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
            professionalstandedreviewingofficer: appraisalRepotDetail[0].professionalstandedreviewingofficer != null ? appraisalRepotDetail[0].professionalstandedreviewingofficer.toString() : null,
            leadershipqualitiesreviewingofficer: appraisalRepotDetail[0].leadershipqualitiesreviewingofficer != null ? appraisalRepotDetail[0].leadershipqualitiesreviewingofficer.toString() : null,
            efficiencyavggradationreviewingofficer : appraisalRepotDetail[0].efficiencyavggradationreviewingofficer != null ? appraisalRepotDetail[0].efficiencyavggradationreviewingofficer.toString() : null,
            teardownreviewingofficer: appraisalRepotDetail[0].teardownreviewingofficer != null ? appraisalRepotDetail[0].teardownreviewingofficer.toString() : null,
            teamworkabilityreviewingofficer : appraisalRepotDetail[0].teamworkabilityreviewingofficer != null ? appraisalRepotDetail[0].teamworkabilityreviewingofficer.toString() : null
          })
            this.isClosed = appraisalRepotDetail[0].isclosed;
            this.isExplained = appraisalRepotDetail[0].isexplained;
            this.isTAOExplanationSubmitted = appraisalRepotDetail[0].isexplained;

            const control = this.taoRejectForm.get('taoreason');
            if (this.isExplained) {
              control?.disable();
            } 
            this.taoRejectForm.patchValue({
              taoreason: appraisalRepotDetail[0].taoreason,
              taoexplanationfile: appraisalRepotDetail[0].taoexplanationfile
            });
            this.TAOExplanationFileName = appraisalRepotDetail[0].taoexplanationfile;

            this.isModified = appraisalRepotDetail[0].ismodified;
            this.isRechecked = appraisalRepotDetail[0].isrechecked;

            if(!this.isModified){
              this.djdaContinueForm.patchValue({
                reason: appraisalRepotDetail[0].djdareason,
                marks: appraisalRepotDetail[0].overallgradation,
                place: appraisalRepotDetail[0].djdaplace,
                date: new Date(appraisalRepotDetail[0].djdadate),
                signature: appraisalRepotDetail[0].djdasignature
              });
            }else if(this.isModified){
              this.djdaModifyForm.patchValue({
                reason: appraisalRepotDetail[0].djdareason,
                marks: appraisalRepotDetail[0].djdamarks,
                report: appraisalRepotDetail[0].djdaexplanationfile,
                place: appraisalRepotDetail[0].djdaplace,
                date: new Date(appraisalRepotDetail[0].djdadate),
                signature: appraisalRepotDetail[0].djdasignature
              });
              this.DJDAReportFileName = appraisalRepotDetail[0].djdaexplanationfile;
            }

        }
      }
      this.checkAppraisalPeriod();
    });
  }

  GetReportingofficerDetails(){
    let obj={
      // userid: this.userid,
       employeeid: this.EmployeeId,
       workdurationid: this.WorkDurationId
      }
      this.staffPerformanceDashboardService.getReportingofficerDetails(obj).pipe(first()).subscribe((result: any) => {
       if (result) {
         if (JSON.parse(result.Data).length > 0) {
           var ReportingOfficerDetails = JSON.parse(result.Data);
           this.isCAOExplanationSubmitted = ReportingOfficerDetails[0].isexplained;
         }
       }
       this.checkAppraisalPeriod();
     });
  }

  SaveDraftDetail(){
    if(this.WorkDurationId == null){
       this.toastr.error("Please Select Duration", "Error");
       return;
    }

    // if (this.reviewingOfficerForm.invalid) {
    //   this.reviewingOfficerForm.markAllAsTouched();
    //   this.toastr.error("Enter Valid details.","Error");
    //     return;
    // }
    
    let obj={
      ReviewingOfficerData: this.reviewingOfficerForm.value,
      userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
     }
     this.staffPerformanceDashboardService.saveReviewingOfficerDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.reviewingOfficerForm.reset();
          this.WorkDurationId = null;
          this.isSubmitAndForwardVisible = false;
          this.GetWorkDurationDetail();
          this.getReviewingOfficerDetail();
          this.setupCalculations();
          
          this.toastr.success("Reviewing Officer Details Save Successfully","Success");
        }
      }
    });
  }

  getEstablishmentId(id: number): number | null {
    const item = this.workDurationLst.find(work => work.id === id);
    return item ? item.createdby : null;
  }

  getSelfAppraisalReportDetail() {
    let obj = {
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
    }
    this.staffPerformanceDashboardService.getSelfAppraisalReportDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRptDetail = JSON.parse(result.Data);
          
          this.isDisclose = appraisalRptDetail[0].isdisclose;
          this.isApproved = appraisalRptDetail[0].isapproved;
          this.isRejected = appraisalRptDetail[0].isrejected;
          this.isExplanationRequested = appraisalRptDetail[0].isexplanationrequested;
        }
      }
      else {
        this.isDisclose = false;
      }
      // this.checkAppraisalPeriod();
    });
  }

    // DJDA Continue/Modify popups and forms
  showDJDAContinuePopup: boolean = false;
  showDJDAModifyPopup: boolean = false;
  DJDAReportFileName: string = '';

  djdaContinueForm: FormGroup = new FormGroup({
    reason: new FormControl('', Validators.required),
    marks: new FormControl({value: '', disabled: true}),
    place: new FormControl('', Validators.required),
    date: new FormControl('', Validators.required),
    signature: new FormControl('', Validators.required)
  });

  djdaModifyForm: FormGroup = new FormGroup({
    reason: new FormControl('', Validators.required),
    marks: new FormControl('', [Validators.required, Validators.min(0), Validators.max(10)]),
    report: new FormControl('', Validators.required),
    place: new FormControl('', Validators.required),
    date: new FormControl('', Validators.required),
    signature: new FormControl('', Validators.required)
  });

  openDJDAPopup(type: 'continue' | 'modify') {
    if (type === 'continue') {
      this.djdaContinueForm.patchValue({
        marks: this.reviewingOfficerForm.get('overallgradation')?.value || '',
        date: null,
      });
      this.showDJDAContinuePopup = true;
    } else {
      // this.djdaModifyForm.patchValue({
      //   reason: '',
      //   marks: '',
      //   report: null
      // });
      // this.DJDAReportFileName = '';
      this.showDJDAModifyPopup = true;
    }
  }

  closeDJDAContinuePopup() {
    this.showDJDAContinuePopup = false;
    // this.djdaContinueForm.reset();
  }

  closeDJDAModifyPopup() {
    this.showDJDAModifyPopup = false;
    // this.djdaModifyForm.reset();
    // this.DJDAReportFileName = '';
  }

  async submitDJDAContinue() {
    if (this.djdaContinueForm.valid) {
      this.isModified = false; // false for continue CR
      let obj = {
          check: 8,
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          ismodified: this.isModified,
          djdareason: this.djdaContinueForm.get('reason')?.value || '',
          place: this.djdaContinueForm.get('place')?.value || '',
          date: this.djdaContinueForm.get('date')?.value || '',
          signature: this.djdaContinueForm.get('signature')?.value || ''
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveRejectCRDetailByTAOorDJDA(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("CR Continued successfully");
          await this.SaveCRStatusDetails('RecheckedCR');
          this.closeDJDAContinuePopup();
          this.getReviewingOfficerDetail();
        }else {
          this.isApproved = this.isApproved;
        }
      }
  
  }

  async submitDJDAModify() {
    if (this.djdaModifyForm.valid) {
      
      this.isModified = true; // true for modify CR

      let obj = {
          check: 9,
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          ismodified: this.isModified,
          djdareason: this.djdaModifyForm.get('reason')?.value || '',
          djdamarks: this.djdaModifyForm.get('marks')?.value || '',
          djdaexplanationfile: this.DJDAReportFileName || '',
          place: this.djdaModifyForm.get('place')?.value || '',
          date: this.djdaModifyForm.get('date')?.value || '',
          signature: this.djdaModifyForm.get('signature')?.value || ''
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveRejectCRDetailByTAOorDJDA(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("Modified CR successfully");
          await this.SaveCRStatusDetails('RecheckedCR');
          this.closeDJDAModifyPopup();
          this.getReviewingOfficerDetail();
        }else {
          this.isApproved = this.isApproved;
        }

      } else {
        this.toastr.error('Please fill in all required fields.');
      }
  }

  djdaModifyUploadSuccess(e: SuccessEvent) {
    if (e.response.status == 200) {
      this.DJDAReportFileName = e.response.body;
      this.oparation = e.operation;
      this.removefilename = e.files[0].name.split(".")[0].toLowerCase();
      if (this.DJDAReportFileName !== undefined && this.DJDAReportFileName !== null && this.DJDAReportFileName !== '') {
        this.djdaModifyForm.patchValue({
        report: this.DJDAReportFileName
      });
      }
    } else {
      this.toastr.error('Something Went Wrong..!', 'Error');
    }
  }


  SubmitExplanationOfCR(){
    if(this.taoRejectForm.invalid){
      this.taoRejectForm.markAllAsTouched();
      this.toastr.error("Enter Valid details.","Error");
        return;
    }
    const dialog: DialogRef = this.dialogService.open({
      title: 'Submit Explanation',
      content: 'Are you sure you want to Submit Explanation?',
      actions: [{ text: 'Cancel' }, { text: 'Yes', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe(async (resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Yes') {
        this.isExplained = true;

        let obj = {
          check: 7,
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          isexplained: this.isExplained,
          taoreason: this.taoRejectForm.get('taoreason')?.value || '',
          taoexplanationfile: this.TAOExplanationFileName
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveRejectCRDetailByTAOorDJDA(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("Explanation submitted successfully");
          await this.SaveCRStatusDetails('TAOExplanationSubmitted');
        }
        }else {
          this.isApproved = this.isApproved;
        }
    });
      
  }

    async SaveCRStatusDetails(CRName: string){

    let obj: any = {};

    if(CRName == 'TAOExplanationSubmitted'){
      obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid:  Status.ExplanationSubmitted,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.DJDAOfficerData[0]?.id || null,
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.Establishment,
        assignedbyofficelevel: null, // N/A for forward
        assignedtoofficelevel: OfficeLevel.EstablishmentDivision,
        userid: this.loginService.currentUserValue()?.id
      }
    }else if(CRName == 'RecheckedCR'){
      obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid:  Status.Rechecked,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.getEstablishmentId(this.WorkDurationId),
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.Establishment,
        assignedbyofficelevel: OfficeLevel.EstablishmentDivision,
        assignedtoofficelevel: OfficeLevel.EstablishmentTaluka, 
        userid: this.loginService.currentUserValue()?.id
      }
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveCRStatusDetails(obj));
    if (result) {
      this.toastr.success("CR status updated");
    }
  }

  async getDJDAOfficerDetail() {
    let obj= {
      role_id: this.AgriAssistanceSupervisorDetail?.role_id || null,
      employeeId: this.EmployeeId
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetDJDAOfficerDetail(obj));

    if (result && result.Data) {
      this.DJDAOfficerData = JSON.parse(result.Data);
    }
  }


  openDocument(doc: any) {
    window.open(environment.AttachmentsPath + doc, "_blank");
  }

  successEventHandler(e: SuccessEvent) {
    if (e.response.status == 200) {
      this.FileName = e.response.body;
      this.TAOExplanationFileName = this.FileName;
      this.oparation = e.operation;
      this.removefilename = e.files[0].name.split(".")[0].toLowerCase();
      if (this.FileName !== undefined && this.FileName !== null && this.FileName !== '') {
        this.taoRejectForm.patchValue({
          taoexplanationfile: JSON.stringify(this.TAOExplanationFileName)
        })
      }
    } else {
      this.toastr.error('Something Went Wrong..!', 'Error');
    }
  }

  removeDoc() {

    const dialog: DialogRef = this.dialogService.open({
      title: 'Delete Confirmation',
      content: 'Are you sure you want to delete this file?',
      actions: [{ text: 'Cancel' }, { text: 'Delete', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe((resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Delete') {
        this.FileName = '';
        this.TAOExplanationFileName = '';
        this.taoRejectForm.patchValue({
          taoexplanationfile: this.TAOExplanationFileName
        });
      }
    });
  }
  async forwardReviewingOfficerData(){
    
    if(this.TargetAndAchievedDetails === null || this.TargetAndAchievedDetails.TargetAchievedData === null || 
      this.TargetAndAchievedDetails.TargetAchievedData.TaskDetailsData[2].ReviewingOfficerGrade === null){
      this.toastr.error("Please fill all Target and Achieved details before forwarding.","Error");
      return;
    }
    if(this.WorkDurationId == null){
       this.toastr.error("Please Select Duration", "Error");
       return;
    }

    if (this.reviewingOfficerForm.invalid) {
      this.reviewingOfficerForm.markAllAsTouched();
      this.toastr.error("Enter Valid details.","Error");
        return;
    }
    
    this.SaveDraftDetail();
    const obj = {
        employeeid:this.EmployeeId,
        formid:this.activeFormId,
        workdurationid:this.WorkDurationId,
        statusid: Status.Submitted,
        assignedby:this.loginService.currentUserValue()?.id,
        assigneduserid: this.getEstablishmentId(this.WorkDurationId),
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.Establishment,
        assignedbyofficelevel: null, // N/A for forward
        assignedtoofficelevel: OfficeLevel.EstablishmentTaluka, 
        userid:this.loginService.currentUserValue()?.id
      }

      const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
      if (result.Data[0].flag === 1) {
        this.GetWorkDurationDetail();
        this.GetCRStatusDetails();
        this.toastr.success("Details Submitted successfully");
        this.router.navigate([`/controller/order-detail`]);
      }
  }


  async RevertReviewingDetail(){

    if(this.ReportingOfficerObj.id == null || this.ReportingOfficerObj.id == undefined){
      this.toastr.error("No Reporting Officer Assigned","Error");
      return;
    }
    
    const obj = {
      employeeid:this.EmployeeId,
      formid:this.activeFormId - 1,
      workdurationid:this.WorkDurationId,
      statusid: Status.Revert,
      assignedby:this.loginService.currentUserValue()?.id,
      assigneduserid: this.ReportingOfficerObj.id || null,
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: this.ReportingOfficerObj?.role_id || null,
      assignedbyofficelevel: null, // N/A for revert
      assignedtoofficelevel: null, // N/A for revert
      userid:this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result.Data[0].flag === 1) {
      this.GetWorkDurationDetail();
      this.GetCRStatusDetails();
      this.toastr.success("Details Reverted successfully");
      this.router.navigate([`/controller/order-detail`]);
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
    this.reviewingOfficerForm.get('professionalstandedreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation());
    this.reviewingOfficerForm.get('leadershipqualitiesreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation());
    this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation()); 
    this.reviewingOfficerForm.get('teamworkabilityreviewingofficer').valueChanges.subscribe(() => this.calculateavggradation());1 
  }
  calculateavggradation() {
    const workaccomplishval = parseFloat(this.reviewingOfficerForm.get('workaccomplishmentreviewingofficer').value) || 0; 
    const qualityoutputval = parseFloat(this.reviewingOfficerForm.get('qualityoutputreviewingofficer').value) || 0; 
    const exceptionalworkval = parseFloat(this.reviewingOfficerForm.get('exceptionalworkreviewingofficer').value) || 0; 
    this.reviewingOfficerForm.get('avggradationreviewingofficer').setValue(((workaccomplishval + qualityoutputval + exceptionalworkval)/3).toFixed(2).toString(), { emitEvent: false });

    const workattributeval = parseInt(this.reviewingOfficerForm.get('workattrreviewingofficer').value) || 0; 
    const responsibilityval = parseInt(this.reviewingOfficerForm.get('reviewingofficerresponsibility').value) || 0; 
    const overallbearingval = parseInt(this.reviewingOfficerForm.get('overallbearingreviewingofficer').value) || 0; 
    const emotinalstabilityval = parseInt(this.reviewingOfficerForm.get('emontionalstabilityreviewingofficer').value) || 0; 
    const communicationskillval = parseInt(this.reviewingOfficerForm.get('communicationskillreviewingofficer').value) || 0; 
    const workcapacityval = parseInt(this.reviewingOfficerForm.get('workcapacityreviewingofficer').value) || 0; 
    const professionalstandardval = parseInt(this.reviewingOfficerForm.get('professionalstandedreviewingofficer').value) || 0;
    const leadershipqualitiesval = parseInt(this.reviewingOfficerForm.get('leadershipqualitiesreviewingofficer').value) || 0;
    this.reviewingOfficerForm.get('avgpersonalgradationreviewingofficer').setValue(((workattributeval + responsibilityval + overallbearingval 
      + emotinalstabilityval + communicationskillval + workcapacityval+ professionalstandardval + leadershipqualitiesval )/8).toFixed(2).toString(), { emitEvent: false });

    const knowledgeval = parseInt(this.reviewingOfficerForm.get('knowledgeofreviewingofficer').value) || 0; 
    const stratergicval = parseInt(this.reviewingOfficerForm.get('stratergicplanningreviewingofficer').value) || 0; 
    const decisionabilityval = parseInt(this.reviewingOfficerForm.get('decisionabilityreviewingofficer').value) || 0; 
    const initiativeval = parseInt(this.reviewingOfficerForm.get('initiativereviewingofficer').value) || 0; 
    const coordinationabilityval = parseInt(this.reviewingOfficerForm.get('coordinationabilityreviewingofficer').value) || 0; 
    const teamworkabilityval = parseInt(this.reviewingOfficerForm.get('teamworkabilityreviewingofficer').value) || 0;
    this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').setValue(((knowledgeval + stratergicval + decisionabilityval 
      + initiativeval + coordinationabilityval  + teamworkabilityval )/6).toFixed(2).toString(), { emitEvent: false });
  
    const overallgradationval = (parseInt(this.reviewingOfficerForm.get('avggradationreviewingofficer').value) * 4 + 
                             parseInt(this.reviewingOfficerForm.get('avgpersonalgradationreviewingofficer').value) * 3 + 
                             parseInt(this.reviewingOfficerForm.get('efficiencyavggradationreviewingofficer').value) * 3) / 10 ; 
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
    const charCode = event.which ? event.which : event.keyCode;
    const inputValue: string = event.target.value;

    // Allow: Backspace (8), Delete (46), Arrow keys (37-40), Tab (9), Enter (13)
    if ([8, 9, 13, 37, 39, 46].includes(charCode)) {
        return true;
    }

    // Allow: Digits (0-9) and one decimal point (.)
    if ((charCode >= 48 && charCode <= 57) || charCode === 46) {

        // Ensure only one decimal point (.)
        if (charCode === 46 && inputValue.includes('.')) {
            return false;
        }

        // Ensure only up to 2 decimal places
        if (inputValue.includes('.')) {
            const decimalPart = inputValue.split('.')[1];
            if (decimalPart && decimalPart.length >= 2) {
                return false;
            }
        }
        return true;
    }

    return false;
  }

  onWorkDurationChange(id:any){
    this.isExplanationRequested = false;
    this.isTAOExplanationSubmitted = false;
    this.isCAOExplanationSubmitted = false;
    this.WorkDurationId = id;
    this.djdaContinueForm.reset();
    this.djdaModifyForm.reset();
    this.DJDAReportFileName = '';
    this.isRechecked = false;
    this.GetTargetAndAchievedDetails();
    if(id == null){
      this.isLessthenNinetyDays = false;
      this.buildReviewingOfficerForm();
    }
    else{
      const selectedDurationObj = this.workDurationLst.find((x: any) => x.id == id);
      const parts = selectedDurationObj.duration.split('-');
      const fromDate = parts[0].trim();
      const toDate = parts[1].replace(/\(.*?\)/, '').trim();
     
      this.FromDate = this.convertToDate(fromDate);
      this.ToDate = this.convertToDate(toDate);
  
      const selectedWorkDuration = this.workDurationLst.find((x: any) => x.id === id);
      if (selectedWorkDuration) {
        const statusId = selectedWorkDuration.statusid;
        if(statusId === null){
          this.isSubmitAndForwardVisible = true;
          this.reviewingOfficerForm.enable();
        }
        else{
          this.isSubmitAndForwardVisible = false;
          this.reviewingOfficerForm.disable();
        }
      } else {
        this.isSubmitAndForwardVisible = false; // Hide button if no valid work duration is selected
        this.reviewingOfficerForm.disable();
      }

      this.reviewingOfficerForm.reset();
      this.buildReviewingOfficerForm();
      this.setupCalculations();
      this.getReviewingOfficerDetail();

      this.workDurationChange.emit(id);
      this.getSelfAppraisalReportDetail();
      this.GetReportingofficerDetails();
      this.GetCRStatusDetails();
    }
    
  }

  convertToDate(dateStr: string): Date | null {
    if (!dateStr) return null;
  
    // Expecting format: DD/MM/YYYY
    const [day, month, year] = dateStr.split('/').map(Number);
  
    // Create a JS Date object (month is 0-based)
    return new Date(year, month - 1, day);
  }

  workDurationLst:any;
  selectedDuration: any;

  GetWorkDurationDetail(){
    let obj={
      employeeid:  this.EmployeeId,
      formid: this.activeFormId,
      roleid: this.roleid,
      officeid: this.officeId
    }
     this.staffPerformanceDashboardService.getWorkDurationDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        this.workDurationLst = JSON.parse(result.Data);
      }
    });
  }

  handleRadioChange(event){
    if(event.target.value == "false"){
       this.reviewingOfficerForm.controls['opiniondetailsandreason'].setValidators([Validators.required]);
       this.reviewingOfficerForm.controls['opiniondetailsandreason'].updateValueAndValidity();   
    }
    else{
      this.reviewingOfficerForm.controls['opiniondetailsandreason'].clearValidators();
      this.reviewingOfficerForm.controls['opiniondetailsandreason'].updateValueAndValidity();   
    }
  }

  async downloadPDF(options: {
    elementId: string;
    fileName?: string;
    scale?: number;
    quality?: number;
    pdfModeClass?: string;
  }) {
    this.spinner.show();
    const {
      fileName = 'document.pdf',
      scale = 1,
      quality = 1,
      pdfModeClass = 'pdf-mode'
    } = options;

    // List all section IDs in order
    const sectionIds = [
      'headerSection',
      'TAOSection',
      'section1',
      'tableA', // special handling
      'tableB', // special handling
      'tableC', // special handling
      'restSections',
      'crmodifiedcontinued'
    ];

    // Sections that should not be split
    const noSplitSections = [
      'tableA', 
      'tableB', 
      'tableC'
    ];
    

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      let currentY = 0;

      for (const sectionId of sectionIds) {
        const section = document.getElementById(sectionId);
        if (!section) continue;

        // Add PDF mode class for styling
        section.classList.add(pdfModeClass);

        // Render section to canvas
        const canvas = await html2canvas(section, { scale, scrollY: 0 });
        const imgData = canvas.toDataURL('image/jpeg', quality);
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;

        const paddingTop = 6;
        const paddingLeft = 3;
        const paddingRight = 3;

        const availableWidth = pdfWidth - paddingLeft - paddingRight;

        // Calculate proportional height for the scaled width
        const scaledHeight = (canvas.height * availableWidth) / canvas.width;

        // For page break logic, use availableHeight
        const availableHeight = pdfHeight - paddingTop; // bottom padding can be added if needed

        // For no-split sections:
        if (noSplitSections.includes(sectionId)) {
          if (currentY + scaledHeight > availableHeight) {
            pdf.addPage();
            currentY = 0;
          }
          pdf.addImage(imgData, 'JPEG', paddingLeft, paddingTop + currentY, availableWidth, scaledHeight);
          currentY += scaledHeight;
        } else {
          if (currentY + scaledHeight > availableHeight) {
            pdf.addPage();
            currentY = 0;
          }
          pdf.addImage(imgData, 'JPEG', paddingLeft, paddingTop + currentY, availableWidth, scaledHeight);
          currentY += scaledHeight;
        }

        // Remove PDF mode class after rendering
        section.classList.remove(pdfModeClass);

      }

      pdf.save(fileName);
      this.spinner.hide();
    } catch (error) {
      this.spinner.hide();
      console.error('PDF generation error:', error);
    }
  }

  onDownloadPDF() {
    this.downloadPDF({
      elementId: 'reviewingofficersection',
      fileName: 'reviewing-officer-section.pdf',
      scale: 1,
      quality: 0.9
    });
  }

  getSelectedWorkDurationText(): string {
    const selected = this.workDurationLst?.find(x => x.id === this.WorkDurationId);
    // console.log(selected);
    
    return selected ? selected.duration : 'N/A';
  }

  checkAppraisalPeriod() {
  
    if (this.FromDate && this.ToDate) {
      // Convert to Date objects
      const start = new Date(this.FromDate);
      const end = new Date(this.ToDate);
  
      // Calculate difference in milliseconds
      const diffTime = Math.abs(end.getTime() - start.getTime());
  
      // Convert to days
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
  
      // Check if less than 90 days
      if (diffDays < 90) {
        this.isLessthenNinetyDays = true;
      }
      else{
        this.isLessthenNinetyDays = false;
      }
    }
  
  }

  async GetTargetAndAchievedDetails() {

    const obj: TargetAndAchievedModel = {
      check: 1,
      workdurationid: this.WorkDurationId,
      employeeid: this.EmployeeId,
      userid: this.loginService.currentUserValue()?.id,
      TaskDetailsData: null,
      HorticultureData: null,
      SoilConservationData: null,
      SoulData: null,
      AgriculturalData: null,
      TargetAchievedOtherDetails: null
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetTargetAndAchievedDetailsNew(obj));

    if (result) {
      this.TargetAndAchievedDetails = JSON.parse(result.Data);
    }
  }
}
