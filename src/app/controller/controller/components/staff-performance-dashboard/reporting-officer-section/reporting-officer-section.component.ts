import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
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
import { DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { SuccessEvent } from '@progress/kendo-angular-upload';
import { OutputDialog } from 'src/app/core/models/UserModels';
import { environment } from 'src/environments/environment';
import { TargetAndAchievedData, TargetAndAchievedModel } from 'src/app/core/models/target-achieved-models';

@Component({
  selector: 'app-reporting-officer-section',
  templateUrl: './reporting-officer-section.component.html',
  styleUrls: ['./reporting-officer-section.component.scss']
})
export class ReportingOfficerSectionComponent implements OnInit {

  uploadSaveUrl = `${environment.StaffPerformanceUrl}PerformanceAppraisal/UploadAttchments`;
  uploadRemoveUrl = "removeUrl";

  @Input() SelectedOfficerData: any;
  @Input() activeFormId!: number;
  @Output() workDurationChange = new EventEmitter<any>();

  userid: any;
  roleid: any;
  EmployeeId: any;
  WorkDurationId: any = null;
  public reportingOfficerForm: FormGroup = new FormGroup({});
  AgriAssistanceSupervisorDetail: any = [];
  ReportingOfficerData: any = [];
  ReviewingOfficerData: any = [];
  ReviewingOfficerObj: any;
  FromDate:any;
  ToDate:any;
  isLessthenNinetyDays: boolean = false;
  isSubmitAndForwardVisible: boolean = false; // Flag to control button visibility

  isDisclose: boolean = false;
  isApproved: boolean = false;
  isRejected: boolean = false;
  isExplained: boolean = false;
  isExplanationRequested: boolean = false;
  isExplanationSubmitted: boolean = false;
  CAOExplanationFileName: any;
  TargetAndAchievedDetails: TargetAndAchievedData;
  dynamicPlaceholder: string = 'Enter Reason';  // Default value for placeholder


  caoRejectForm: FormGroup = new FormGroup({
    caoreason: new FormControl('', Validators.required),
    caoexplanationfile: new FormControl(null, Validators.required)
  });
  DJDAOfficerData: any;
  FileName: any;
  oparation: any;
  removefilename: any;
  Roles: typeof Roles;
  OfficeLevel: typeof OfficeLevel;
  officeId: number;
  CRStatusDetails: any;

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private spinner: NgxSpinnerService,
    private route: ActivatedRoute,
    private pdfService: PdfService,
    private dialogService: DialogService,
    private router: Router,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService) { 
      this.userid = this.loginService.currentUserValue().id;
      this.roleid = this.loginService.currentUserValue().role_id;
      this.officeId = this.loginService.currentUserSubject.value.office_id;

      this.buildReportingOfficerForm();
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
    await this.getReviewingOfficerDetail();
    await this.getDJDAOfficerDetail();
    this.GetWorkDurationDetail();
    this.GetWorkCompletionDetails();
    this.GetReportingofficerDetails();
  }

  buildReportingOfficerForm(){
    this.reportingOfficerForm = new FormGroup({
      id: new FormControl(null),
      isreportingofficerworkagree: new FormControl(null, [Validators.required]),
      opiniondetailsandreason: new FormControl(null, [Validators.required]),
      overallassessment: new FormControl(null, [Validators.required]),
      isfurnishfactualdetails: new FormControl(null, [Validators.required]),
      furnishfactualdetailsRemarks: new FormControl(null, [Validators.required]),
      isskillupgradation: new FormControl(null, [Validators.required]),
      skillupgradationRemark: new FormControl(null),
      workaccomplishmentreportingofficer: new FormControl(null, [Validators.required]),
      qualityoutputreportingofficer: new FormControl(null, [Validators.required]),
      exceptionalworkreportingofficer: new FormControl(null, [Validators.required]),
      avggradationreportingofficer: new FormControl(null, [Validators.required]),
      workattrreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      reportingofficerresponsibility: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      overallbearingreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      emontionalstabilityreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      communicationskillreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      workcapacityreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      professionalstandedreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      leadershipqualitiesreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),      
      avgpersonalgradationreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      knowledgeofreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      stratergicplanningreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      decisionabilityreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      initiativereportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      coordinationabilityreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      teamworkability: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      efficiencyavggradationreportingofficer: new FormControl(null, [Validators.required, Validators.min(0), Validators.max(10)]),
      characterandintegrityRemarks: new FormControl(null, [Validators.required]),
      StrengthsRemark: new FormControl(null, [Validators.required]),
      isStateofHealth: new FormControl(null, [Validators.required]),
      overallgradation: new FormControl(null, [Validators.required]),
      place: new FormControl(null, [Validators.required]),
      date: new FormControl(new Date(), [Validators.required]),
      signature: new FormControl(null, [Validators.required])
    })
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

  async getReviewingOfficerDetail() {
    let obj= {
      role_id: this.AgriAssistanceSupervisorDetail?.role_id || null,
      employeeId: this.EmployeeId
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetReviewingOfficerDetail(obj));

    if (result && result.Data) {
      this.ReviewingOfficerData = JSON.parse(result.Data);
      this.ReviewingOfficerObj = this.ReviewingOfficerData[0];
    }
    
  }

  async GetCRStatusDetails() {
    let obj = {
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId,
      formid: this.activeFormId,
      prevformid: Forms.SelfAppraisalForm,
      nextformid: Forms.ReviewingForm,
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

  async forwardReportingOfficerData(){
    if(this.WorkDurationId == null){
        this.toastr.error("Please Select Duration", "Error");
        return;
    }
    if (this.reportingOfficerForm.invalid) {
      this.toastr.error("Enter Valid details.","Error");
        return;
    }
    
    if(this.TargetAndAchievedDetails === null || this.TargetAndAchievedDetails.TargetAchievedData === null ||
      this.TargetAndAchievedDetails.TargetAchievedData.TaskDetailsData[2].ReportingOfficerGrade === null){
      this.toastr.error("Please fill all Target and Achieved details before forwarding.","Error");
      return;
    }
    this.SaveDraftDetail();

    if(this.ReviewingOfficerObj?.id == null || this.ReviewingOfficerObj?.id == undefined){
      this.toastr.error("No Reviewing Officer Assigned","Error");
      return;
    }

    

    const obj = {
      employeeid:this.EmployeeId,
      formid:this.activeFormId,
      workdurationid:this.WorkDurationId,
      statusid: Status.Forward,
      assignedby: this.loginService.currentUserValue()?.id, //13376
      assigneduserid: this.ReviewingOfficerObj?.id || null,
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: this.ReviewingOfficerObj?.role_id || null,
      assignedbyofficelevel: null, // N/A for forward
      assignedtoofficelevel: null, // N/A for forward
      userid:this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result.Data[0].flag === 1) {
      this.GetWorkDurationDetail()
      this.GetCRStatusDetails();
      this.toastr.success("Details Forwarded successfully");
      this.router.navigate([`/controller/order-detail`]);
    }
  }

  async RevertReportingDetail(){
    const obj = {
      employeeid:this.EmployeeId,
      formid:this.activeFormId - 1,
      workdurationid:this.WorkDurationId,
      statusid: Status.Revert,
      assignedby:this.loginService.currentUserValue()?.id,
      assigneduserid: this.EmployeeId,
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: this.AgriAssistanceSupervisorDetail?.role_id || null,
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

  SaveDraftDetail(){

    if(this.WorkDurationId == null){
      this.toastr.error("Please Select Duration", "Error");
      return;
   }

  //  if (this.reportingOfficerForm.invalid) {
  //   this.toastr.error("Enter Valid details.","Error");
  //     return;
  // }

    let obj={
      ReportingOfficerData: this.reportingOfficerForm.value,
      userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
     }
     this.staffPerformanceDashboardService.saveReportingOfficerDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.reportingOfficerForm.reset();
          this.WorkDurationId = null;
          this.GetWorkDurationDetail();
          this.GetWorkCompletionDetails();
          this.GetReportingofficerDetails();
         
          this.toastr.success("Reporting Officer Detail Save Successfully","Success");
        }
      }
    });
  }

  GetWorkCompletionDetails(){
    let obj={
      // userid: this.userid,
       employeeid: this.EmployeeId,
       workdurationid: this.WorkDurationId
      }
      this.staffPerformanceDashboardService.getWorkCompletionDetails(obj).pipe(first()).subscribe((result: any) => {
       if (result) {
         if (JSON.parse(result.Data).length > 0) {
           var workCompletionDetails = JSON.parse(result.Data);
           let workaccomplishmentreportingofficerValue = (
                (workCompletionDetails[0].totalreportinggrade 
                  - (workCompletionDetails[0].reportingqualityavg 
                    + workCompletionDetails[0].reportinginnovativeavg)
                )*10/80).toFixed(2);

          let avggradationreportingofficerValue = (
              parseFloat(workaccomplishmentreportingofficerValue) +
              parseFloat(workCompletionDetails[0].reportingqualityavg) +
              parseFloat(workCompletionDetails[0].reportinginnovativeavg)
            ) / 3;

           this.reportingOfficerForm.patchValue({
            workaccomplishmentreportingofficer: workaccomplishmentreportingofficerValue,
            qualityoutputreportingofficer : workCompletionDetails[0].reportingqualityavg.toString(),
            exceptionalworkreportingofficer : workCompletionDetails[0].reportinginnovativeavg.toString(),
            // avggradationreportingofficer : workCompletionDetails[0].totalreportinggrade?.toFixed(2).toString(),
            avggradationreportingofficer : avggradationreportingofficerValue.toFixed(2).toString(),
           })
         }
         else{
           //this.reportingOfficerForm.reset();
         }
         this.OverallGradation();
       }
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

           this.reportingOfficerForm.patchValue({
            id: ReportingOfficerDetails[0].id,
            isreportingofficerworkagree: ReportingOfficerDetails[0]?.isreportingofficerworkagree,
            opiniondetailsandreason: ReportingOfficerDetails[0]?.opiniondetailsandreason,
            overallassessment: ReportingOfficerDetails[0]?.overallassessment,
            isfurnishfactualdetails: ReportingOfficerDetails[0]?.isfurnishfactualdetails,
            furnishfactualdetailsRemarks: ReportingOfficerDetails[0]?.furnishfactualdetailsremarks,
            isskillupgradation: ReportingOfficerDetails[0]?.isskillupgradation,
            skillupgradationRemark: ReportingOfficerDetails[0]?.skillupgradationremark,
            // workaccomplishmentreportingofficer: ReportingOfficerDetails[0]?.workaccomplishmentreportingofficer?.toFixed(2),
            qualityoutputreportingofficer: ReportingOfficerDetails[0]?.qualityoutputreportingofficer?.toString(),
            exceptionalworkreportingofficer: ReportingOfficerDetails[0]?.exceptionalworkreportingofficer?.toString(),
            // avggradationreportingofficer: ReportingOfficerDetails[0]?.avggradationreportingofficer?.toString(),
            workattrreportingofficer: ReportingOfficerDetails[0]?.workattrreportingofficer?.toString(),
            reportingofficerresponsibility: ReportingOfficerDetails[0]?.reportingofficerresponsibility?.toString(),
            overallbearingreportingofficer: ReportingOfficerDetails[0]?.overallbearingreportingofficer?.toString(),
            emontionalstabilityreportingofficer: ReportingOfficerDetails[0]?.emontionalstabilityreportingofficer?.toString(),
            communicationskillreportingofficer: ReportingOfficerDetails[0]?.communicationskillreportingofficer?.toString(),
            workcapacityreportingofficer: ReportingOfficerDetails[0]?.workcapacityreportingofficer?.toString(),
            professionalstandedreportingofficer: ReportingOfficerDetails[0]?.professionalstandedreportingofficer?.toString(),
            leadershipqualitiesreportingofficer: ReportingOfficerDetails[0]?.leadershipqualitiesreportingofficer?.toString(),
            avgpersonalgradationreportingofficer: ReportingOfficerDetails[0]?.avgpersonalgradationreportingofficer?.toString(),
            knowledgeofreportingofficer: ReportingOfficerDetails[0]?.knowledgeofreportingofficer?.toString(),
            stratergicplanningreportingofficer: ReportingOfficerDetails[0]?.stratergicplanningreportingofficer?.toString(),
            decisionabilityreportingofficer: ReportingOfficerDetails[0]?.decisionabilityreportingofficer?.toString(),
            initiativereportingofficer: ReportingOfficerDetails[0]?.initiativereportingofficer?.toString(),
            coordinationabilityreportingofficer: ReportingOfficerDetails[0]?.coordinationabilityreportingofficer?.toString(),
            teamworkability: ReportingOfficerDetails[0]?.teamworkability?.toString(),
            efficiencyavggradationreportingofficer: ReportingOfficerDetails[0]?.efficiencyavggradationreportingofficer?.toString(),
            characterandintegrityRemarks: ReportingOfficerDetails[0]?.characterandintegrityremarks,
            StrengthsRemark: ReportingOfficerDetails[0]?.strengthsremark,
            isStateofHealth: ReportingOfficerDetails[0]?.isstateofhealth,
            // overallgradation: ReportingOfficerDetails[0]?.overallgradation?.toString(),
            place: ReportingOfficerDetails[0]?.place,
            date: new Date(ReportingOfficerDetails[0]?.date),
            signature: ReportingOfficerDetails[0]?.signature
           })
           this.OverallGradation();

           this.isExplained = ReportingOfficerDetails[0]?.isexplained;
            const control = this.caoRejectForm.get('caoreason');
            if (this.isExplained) {
              control?.disable();
            } 

            this.caoRejectForm.patchValue({
              caoreason: ReportingOfficerDetails[0]?.caoreason,
              caoexplanationfile: ReportingOfficerDetails[0]?.caoexplanationfile
            });
            this.CAOExplanationFileName = ReportingOfficerDetails[0]?.caoexplanationfile;
         }
       }
       this.checkAppraisalPeriod();
     });
  }

  AveragegradationonPersonalAttributes(){
    
    var avgpersonalgradationreportingofficer =  (Number(this.reportingOfficerForm.get('workattrreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('reportingofficerresponsibility')?.value)
    + Number(this.reportingOfficerForm.get('overallbearingreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('emontionalstabilityreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('communicationskillreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('workcapacityreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('professionalstandedreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('leadershipqualitiesreportingofficer')?.value)) ;

    this.reportingOfficerForm.patchValue({
      avgpersonalgradationreportingofficer: (avgpersonalgradationreportingofficer/8).toFixed(2).toString()

     })
     this.OverallGradation();
  }

  EfficiencyData(){
    var efficiencyavggradationreportingofficer = (Number(this.reportingOfficerForm.get('knowledgeofreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('stratergicplanningreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('decisionabilityreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('initiativereportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('coordinationabilityreportingofficer')?.value)
    + Number(this.reportingOfficerForm.get('teamworkability')?.value)) ;

    this.reportingOfficerForm.patchValue({
      efficiencyavggradationreportingofficer: (efficiencyavggradationreportingofficer/6).toFixed(2).toString()

     })
     this.OverallGradation();
  }

  OverallGradation(){
    this.reportingOfficerForm.patchValue({
      overallgradation: (((Number(this.reportingOfficerForm.get('avggradationreportingofficer')?.value)*4)
                        + (Number(this.reportingOfficerForm.get('avgpersonalgradationreportingofficer')?.value)*3)
                        + (Number(this.reportingOfficerForm.get('efficiencyavggradationreportingofficer')?.value)*3))/10).toFixed(2).toString()
     })
  }

  onWorkDurationChange(id:any){
    this.isExplanationRequested = false;
    this.WorkDurationId = id;
    this.caoRejectForm.reset();
    this.CAOExplanationFileName = null;
    this.GetTargetAndAchievedDetails();
    if(id == null){
      this.isLessthenNinetyDays = false;
      this.buildReportingOfficerForm();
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
        if(statusId === null || statusId === Status.Revert){
          this.isSubmitAndForwardVisible = true;
          this.reportingOfficerForm.enable();
        }
        else{
          this.isSubmitAndForwardVisible = false;
          this.reportingOfficerForm.disable();
        }
      } else {
        this.isSubmitAndForwardVisible = false; // Hide button if no valid work duration is selected
        this.reportingOfficerForm.disable();
      }
  
      this.reportingOfficerForm.reset();
      this.buildReportingOfficerForm();
      this.GetWorkCompletionDetails();
      this.GetReportingofficerDetails();
      this.workDurationChange.emit(id);
      this.getSelfAppraisalReportDetail();
      this.GetCRStatusDetails();
    }
    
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
  
  
    SubmitExplanationOfCR(){
      if(this.caoRejectForm.invalid){
        this.caoRejectForm.markAllAsTouched();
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
            check: 6,
            employeeid: this.EmployeeId,
            userid: this.userid,
            workdurationid: this.WorkDurationId,
            isexplained: this.isExplained,
            caoreason: this.caoRejectForm.get('caoreason')?.value || '',
            caoexplanationfile: this.CAOExplanationFileName
          };

          let result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveRejectCRDetailByCAO(obj));
          
          if (result.Data[0].flag === 1) {
            this.toastr.success("Explanation submitted successfully");
            await this.SaveCRStatusDetails('CAOExplanationSubmitted');
          }
        }else {
          this.isApproved = this.isApproved;
        }
      });
        
    }

    async SaveCRStatusDetails(CRName: string){

    let obj: any = {};

    if(CRName == 'CAOExplanationSubmitted'){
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
      this.CAOExplanationFileName = this.FileName;
      this.oparation = e.operation;
      this.removefilename = e.files[0].name.split(".")[0].toLowerCase();
      if (this.FileName !== undefined && this.FileName !== null && this.FileName !== '') {
        this.caoRejectForm.patchValue({
          caoexplanationfile: JSON.stringify(this.CAOExplanationFileName)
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
        this.CAOExplanationFileName = '';
        this.caoRejectForm.patchValue({
          caoexplanationfile: this.CAOExplanationFileName
        });
      }
    });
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
      employeeid: this.EmployeeId,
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
  isrdbdisabled: boolean = false;
  handleRadioChange(event){
    if(event.target.value == "false"){
      this.isrdbdisabled = false;      
       this.reportingOfficerForm.controls['opiniondetailsandreason'].setValidators([Validators.required]);
       this.reportingOfficerForm.controls['opiniondetailsandreason'].updateValueAndValidity(); 
       this.dynamicPlaceholder = 'Enter Reason';  
    }
    else{
      this.reportingOfficerForm.patchValue({
        opiniondetailsandreason: null
      })
      this.isrdbdisabled = true;
      this.reportingOfficerForm.controls['opiniondetailsandreason'].clearValidators();
      this.reportingOfficerForm.controls['opiniondetailsandreason'].updateValueAndValidity();  
      this.dynamicPlaceholder = 'If Agree then no need to enter reason'; 
    }
  }
  handleYesNoRadioChange(event){
    if(event.target.value == "true"){
       this.reportingOfficerForm.controls['furnishfactualdetailsRemarks'].setValidators([Validators.required]);
       this.reportingOfficerForm.controls['furnishfactualdetailsRemarks'].updateValueAndValidity();   
    }
    else{
      this.reportingOfficerForm.controls['furnishfactualdetailsRemarks'].clearValidators();
      this.reportingOfficerForm.controls['furnishfactualdetailsRemarks'].updateValueAndValidity();   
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
      'CAOSection',
      'section1',
      'tableA', // special handling
      'tableB', // special handling
      'tableC', // special handling
      'restSections',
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
      elementId: 'reportingofficersection',
      fileName: 'reporting-officer-section.pdf',
      scale: 1,
      quality: 0.9
    });
  }

  getSelectedWorkDurationText(): string {
    const selected = this.workDurationLst?.find(x => x.id === this.WorkDurationId);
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
