import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { Status, Roles, OfficeLevel, Forms } from 'src/app/core/enums/enums';
import { firstValueFrom } from 'rxjs';
import { PdfService } from '../../../../../core/services/pdf.service';
import { NgxSpinnerService } from 'ngx-spinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { OutputDialog } from 'src/app/core/models/UserModels';
import { environment } from 'src/environments/environment';
import { FileInfo, FileRestrictions, SelectEvent, SuccessEvent } from '@progress/kendo-angular-upload';
import { TargetAndAchievedData, TargetAndAchievedModel } from 'src/app/core/models/target-achieved-models';

@Component({
  selector: 'app-self-appraisal',
  templateUrl: './self-appraisal.component.html',
  styleUrls: ['./self-appraisal.component.scss']
})
export class SelfAppraisalComponent implements OnInit {
  showRejectDialog = false;
  uploadSaveUrl = `${environment.StaffPerformanceUrl}PerformanceAppraisal/UploadAttchments`;
  uploadRemoveUrl = "removeUrl";

  rejectForm: FormGroup = new FormGroup({
    reason: new FormControl('', Validators.required),
    file: new FormControl(null, Validators.required)
  });
  isDisclose: boolean = false;
  isApproved: boolean = false;
  isRejected: boolean = false;
  isExplanationRequested: boolean = false;
  uploadedFile: File | null = null;
  finalOverallGrade: any;
  isRejectApplicable: boolean = false;

  @Input() SelectedOfficerData: any;
  @Input() activeFormId!: number;
  @Output() workDurationChange = new EventEmitter<any>();

  userid: any;
  roleid: any;
  public selfAppraisalReportForm: FormGroup = new FormGroup({});

  EmployeeId: any = null;
  WorkDurationId: number = null;
  workDurationLst: any;
  CRStatusDetails: any;
  Roles:any;
  AgriAssistanceSupervisorDetail: any;
  ReportingOfficerData: any;
  ReportingOfficerObj: any;
  isSubmitAndForwardVisible: boolean = false; // Flag to control button visibility
  FromDate:any;
  ToDate:any;
  isLessthenNinetyDays: boolean = false;
  FileName: any;
  RejectFileName: any;
  oparation: any;
  removefilename: string;
  DJDAOfficerData: any;
  OfficeLevel: typeof OfficeLevel;
  officeId: number;
  ReviewingOfficerData: any;
  TargetAndAchievedDetails: TargetAndAchievedData;
  errorMessage:any;
  public myRestrictions: FileRestrictions = {
    allowedExtensions: ['.pdf']
  };

  constructor(private toastr: ToastrService,
  // ...existing code...
    private loginService: LoginService,
    private route: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private router: Router,
    private pdfService: PdfService,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService: StaffPerformanceDashboardService,
    private dialogService: DialogService) {
    this.userid = this.loginService.currentUserSubject.value.id;
    this.roleid = this.loginService.currentUserSubject.value.role_id;
    this.officeId = this.loginService.currentUserSubject.value.office_id;

    this.Roles = Roles;
    this.OfficeLevel = OfficeLevel;
    this.buildSelfAppraisalForm();
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      }
    });
    this.initializeComponent();

    // // Add dynamic validation for 'dateofsubmission' based on 'assetsliabilitystatement'
    // this.selfAppraisalReportForm.get('assetsliabilitystatement')?.valueChanges.subscribe((value) => {
    //   const dateOfSubmissionControl = this.selfAppraisalReportForm.get('dateofsubmission');
    //   if (value === 'true') {
    //     dateOfSubmissionControl?.setValidators([Validators.required]);
    //   } else {
    //     dateOfSubmissionControl?.clearValidators();
    //   }
    //   dateOfSubmissionControl?.updateValueAndValidity();
    // });
    this.subscribeAssetsLiabilityValidation();
  }

  async initializeComponent() {
    await this.GetAgriAssistanceSupervisorDetail();
    await this.getReportingOfficerDetail();
    await this.getReviewingOfficerDetail();
    await this.getDJDAOfficerDetail();
    this.GetWorkDurationDetail();
    this.getSelfAppraisalReportDetail();
    this.getReviewingOfficerDetails();
  }

  private subscribeAssetsLiabilityValidation(): void {
    this.selfAppraisalReportForm.get('assetsliabilitystatement')?.valueChanges.subscribe((value) => {
      const dateOfSubmissionControl = this.selfAppraisalReportForm.get('dateofsubmission');
      if (value === 'true') {
        dateOfSubmissionControl?.setValidators([Validators.required]);
      } else {
        dateOfSubmissionControl?.clearValidators();
      }
      dateOfSubmissionControl?.updateValueAndValidity();
    });
  }

  onAssetsLiabilityChange(event: any): void {
    this.selfAppraisalReportForm.patchValue({
      dateofsubmission: null
    });
    const value = event.target.value;
    const dateOfSubmissionControl = this.selfAppraisalReportForm.get('dateofsubmission');
    if (value === 'true') {
      dateOfSubmissionControl?.setValidators([Validators.required]);
    } else {
      dateOfSubmissionControl?.clearValidators();
    }
    dateOfSubmissionControl?.updateValueAndValidity();
  }
  
  public taskallocateperiodValue = 'भाग - 2 अ प्रमाणे - सहायक/उप कृषी अधिकारी यांनी द्यावयाचे तांत्रिक कार्यमूल्यमापन \nAs per भाग - 2 अ Technical performance evaluation to be provided by the Assistant / Deputy Agriculture Officer'
  buildSelfAppraisalForm() {
    this.selfAppraisalReportForm = new FormGroup({
      id: new FormControl(null),
      taskdescription: new FormControl(null, [Validators.required,Validators.minLength(50)]),
      taskallocateperiod: new FormControl(this.taskallocateperiodValue),
      importantworkperiod: new FormControl(null, [Validators.required,,Validators.minLength(100)]),
      difficultiesfaced: new FormControl(null, [Validators.required]),
      areaofrequiredtraining: new FormControl('लगतच्या सेवाकालावधीसाठी (for near future in service period):- \n\nदीर्घकालीन सेवाकालावधीसाठी (for long term service period):- ', [Validators.required]),
      assetsliabilitystatement: new FormControl(null, [Validators.required]),
      date: new FormControl(new Date(), [Validators.required]),
      place: new FormControl(null, [Validators.required]),
      signature: new FormControl(null, [Validators.required]),
      dateofsubmission: new FormControl(null)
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

  async getReviewingOfficerDetail() {
    let obj= {
      role_id: this.AgriAssistanceSupervisorDetail?.role_id || null,
      employeeId: this.EmployeeId
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetReviewingOfficerDetail(obj));

    if (result && result.Data) {
      this.ReviewingOfficerData = JSON.parse(result.Data);
    }
  }

  getReviewingOfficerDetails(){
    let obj={
     // userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId 
    }
     this.staffPerformanceDashboardService.getReviewingOfficerDetails(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRepotDetail = JSON.parse(result.Data);
          debugger
          this.isRejectApplicable = appraisalRepotDetail[0].overallgradation ? appraisalRepotDetail[0].overallgradation < 5 : false;
        }
      }
      // this.checkAppraisalPeriod();
    });
  }
  
  async GetWorkDurationDetail() {
    let obj = {
      employeeid: this.EmployeeId,
      formid: this.activeFormId,
      roleid: this.roleid,
      officeid: this.officeId
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.getWorkDurationDetail(obj));
    if (result) {
      this.WorkDurationId = null;
      this.workDurationLst = JSON.parse(result.Data);
      console.log(this.workDurationLst);

    }
  }

  async GetCRStatusDetails() {
    let obj = {
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId,
      formid: this.activeFormId,
      prevformid: Forms.EstablishmentForm,
      nextformid: Forms.ReportingForm,
      roleid: this.roleid
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetCRStatusDetails(obj));
    if (result) {
      this.CRStatusDetails = JSON.parse(result.Data);
      this.SetButtonVisibility();
    }
  }

  getEstablishmentId(id: number): number | null {
    const item = this.workDurationLst.find(work => work.id === id);
    return item ? item.createdby : null;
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

  getSelfAppraisalReportDetail() {
    let obj = {
      // userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
    }
    this.staffPerformanceDashboardService.getSelfAppraisalReportDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          var appraisalRptDetail = JSON.parse(result.Data);
          this.selfAppraisalReportForm.patchValue({
            id: appraisalRptDetail[0].id,
            taskdescription: appraisalRptDetail[0].taskdescription,
            taskallocateperiod: this.taskallocateperiodValue,
            importantworkperiod: appraisalRptDetail[0].importantworkperiod,
            difficultiesfaced: appraisalRptDetail[0].difficultiesfaced,
            areaofrequiredtraining: appraisalRptDetail[0].areaofrequiredtraining,
            assetsliabilitystatement: appraisalRptDetail[0].assetsliabilitystatement,
            date: new Date(appraisalRptDetail[0].date),
            place: appraisalRptDetail[0].place,
            signature: appraisalRptDetail[0].signature,
            dateofsubmission: new Date(appraisalRptDetail[0].dateofsubmission)
          })
          this.isDisclose = appraisalRptDetail[0].isdisclose;
          this.isApproved = appraisalRptDetail[0].isapproved;
          this.isRejected = appraisalRptDetail[0].isrejected;
          this.isExplanationRequested = appraisalRptDetail[0].isexplanationrequested;
          
          if(this.isRejected){
            this.RejectFileName = appraisalRptDetail[0].rejectfile;
            this.rejectForm.patchValue({
              reason: appraisalRptDetail[0].reason,
              rejectfile: appraisalRptDetail[0].rejectfile
            });
            // disable approve and reject button
          }else if (this.isApproved){
            // disable approve and reject button
          }

          this.subscribeAssetsLiabilityValidation();
        }
      }
      else {
        this.isDisclose = false;
      }
      this.checkAppraisalPeriod();
    });
  }

    async ApproveCRDetailByAAorAS(){

    const dialog: DialogRef = this.dialogService.open({
      title: 'Approve Confirmation',
      content: 'Are you sure you want to Approve CR?',
      actions: [{ text: 'Cancel' }, { text: 'Yes', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe(async (resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Yes') {
        this.isApproved = true;

        let obj = {
          check: 3,
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          isapproved: this.isApproved
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.ApproveOrRejectCRDetailByAAorAS(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("CR Approved successfully");
          await this.SaveCRStatusDetails('Approve');
        }
      }else {
        this.isApproved = this.isApproved;
      }
    });
  }

  async RejectCRDetailByAAorAS(){

    if(this.rejectForm.invalid){
      this.toastr.error("Please provide required details for rejection.");
      return;
    }

    const dialog: DialogRef = this.dialogService.open({
      title: 'Reject Confirmation',
      content: 'Are you sure you want to Reject CR?',
      actions: [{ text: 'Cancel' }, { text: 'Yes', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe(async (resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Yes') {
        this.isRejected = true;

        let obj = {
          check: 4,
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          isrejected: this.isRejected,
          reason: this.rejectForm.get('reason')?.value || '',
          rejectfile: this.RejectFileName
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.ApproveOrRejectCRDetailByAAorAS(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("CR Rejected successfully");
          await this.SaveCRStatusDetails('Reject');
          this.showRejectDialog = false;
        }
      }else {
        this.isApproved = this.isApproved;
      }
    });
  }

  async RequestExplanationForCR(){

    const dialog: DialogRef = this.dialogService.open({
      title: 'Request Explanation',
      content: 'Are you sure you want to request an explanation for CR?',
      actions: [{ text: 'Cancel' }, { text: 'Yes', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe(async (resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Yes') {
        this.isExplanationRequested = true;

        let obj = {
          check: 5,
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          isexplanationrequested: this.isExplanationRequested
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.ApproveOrRejectCRDetailByAAorAS(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("Requested CR for explanation");
          await this.SaveCRStatusDetails('ExplanationRequested');
        }
      }else {
        this.isApproved = this.isApproved;
      }
    });
  }

  async SaveCRStatusDetails(CRStatus: string){

    let obj: any = {}

    if (CRStatus === 'Approve') {
      obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid: Status.Approved,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.getEstablishmentId(this.WorkDurationId),
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.Establishment,
        assignedbyofficelevel: null, // N/A for forward
        assignedtoofficelevel: OfficeLevel.EstablishmentTaluka, // N/A 
        userid: this.loginService.currentUserValue()?.id
      }
    } else if (CRStatus === 'Reject') {
      obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid: Status.Rejected,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.DJDAOfficerData[0]?.id || null,
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.Establishment,
        assignedbyofficelevel: null, // N/A 
        assignedtoofficelevel: OfficeLevel.EstablishmentDivision,
        userid: this.loginService.currentUserValue()?.id
      }
    }else if (CRStatus === 'ExplanationRequested') {
      obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid: Status.ExplanationRequested,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.ReviewingOfficerData[0]?.id || null,
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.TAO, // assigning to CAO & TAO for explanation
        assignedbyofficelevel: OfficeLevel.EstablishmentDivision,
        assignedtoofficelevel: null,
        userid: this.loginService.currentUserValue()?.id
      }
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveCRStatusDetails(obj));
    if (result) {
      this.toastr.success("CR status updated");
      await this.getSelfAppraisalReportDetail();
    }
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadedFile = file;
      this.rejectForm.get('file')?.setValue(file);
    }
  }

  confirmReject() {
    if (this.rejectForm.invalid) {
      this.toastr.error('Please provide a reason and upload a file.');
      return;
    }
    // Prepare data for API call
    const reason = this.rejectForm.get('reason')?.value;
    const file = this.uploadedFile;
    // TODO: Implement API call for rejection, including file upload
    this.toastr.success('Self-Appraisal Rejected');
    this.showRejectDialog = false;
    this.rejectForm.reset();
    this.uploadedFile = null;
  }

  cancelReject() {
    this.showRejectDialog = false;
    this.rejectForm.reset();
    this.uploadedFile = null;
  }

  SaveDraftDetail() {

    if (this.WorkDurationId == null) {
      this.toastr.error("Please Select Work Duration")
      return;
    }

    // if(this.selfAppraisalReportForm.invalid){
    //   this.toastr.error("Enter Valid details.","Error");
    //   return;
    // }

    let obj = {
      SelfAppraisalReportData: this.selfAppraisalReportForm.value,
      userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
    }
    this.staffPerformanceDashboardService.saveSelfAppraisalReportDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.toastr.success("Self Appraisal Detail Save Successfully", "Success");
        }
      }
    });
  }

  async RevertSelfAppraisalReportDetail() {
    const obj = {
      employeeid: this.EmployeeId,
      formid: 1,
      workdurationid: this.WorkDurationId,
      statusid: Status.Revert,
      assignedby: this.loginService.currentUserValue()?.id,
      assigneduserid: this.getEstablishmentId(this.WorkDurationId),
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: Roles.Establishment,
      assignedbyofficelevel: null, // N/A for revert
      assignedtoofficelevel: OfficeLevel.EstablishmentTaluka, 
      userid: this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result) {
      this.GetWorkDurationDetail();
      this.GetCRStatusDetails();
      this.toastr.success("Reverted successfully");
      this.router.navigate(['/order-detail']);
    }
  }

  async forwardSelfAppraisalReportData() {
    if (this.WorkDurationId == null) {
      this.toastr.error("Please Select Work Duration")
      return;
    }

    if(this.selfAppraisalReportForm.invalid){
      this.toastr.error("Enter Valid details.","Error");
      return;
    }

    if(this.TargetAndAchievedDetails === null || this.TargetAndAchievedDetails.TargetAchievedData === null || 
      this.TargetAndAchievedDetails.TargetAchievedData.TaskDetailsData[0].TaskDetails === null){
      this.toastr.error("Please fill all Target and Achieved details before forwarding.","Error");
      return;
    }
    this.SaveDraftDetail();
    if(this.ReportingOfficerObj.id == null || this.ReportingOfficerObj?.id == undefined){
      this.toastr.error("No Reporting Officer Assigned","Error");
      return;
    }

    
    const obj = {
      employeeid: this.EmployeeId,
      formid: this.activeFormId,
      workdurationid: this.WorkDurationId,
      statusid: Status.Forward,
      assignedby: this.loginService.currentUserValue()?.id,
      assigneduserid: this.ReportingOfficerObj?.id || null,
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: Roles.CAO, // Forwarding to CAO
      assignedbyofficelevel: null, // N/A for forward
      assignedtoofficelevel: null, // N/A for forward
      userid: this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result) {
      this.GetWorkDurationDetail();
      this.GetCRStatusDetails();
      this.toastr.success("Forwarded successfully");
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
      'section1',
      'footerSection'
    ];

    // Sections that should not be split
    const noSplitSections = [
      'Section1',
      'footerSection'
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
        const paddingBottom = 6;
        const paddingLeft = 3;
        const paddingRight = 3;

        const availableWidth = pdfWidth - paddingLeft - paddingRight;

        // Calculate proportional height for the scaled width
        const scaledHeight = (canvas.height * availableWidth) / canvas.width;

        // For page break logic, use availableHeight
        const availableHeight = pdfHeight - paddingTop - paddingBottom; // bottom padding can be added if needed

        // For no-split sections:
        if (noSplitSections.includes(sectionId)) {
          if (currentY + scaledHeight > availableHeight) {
            pdf.addPage();
            currentY = 0;
          }
          pdf.addImage(imgData, 'JPEG', paddingLeft, paddingTop + currentY, availableWidth, scaledHeight);
          currentY += scaledHeight;
        } else {
          // if (currentY + scaledHeight > availableHeight) {
          //   pdf.addPage();
          //   currentY = 0;
          // }
          // pdf.addImage(imgData, 'JPEG', paddingLeft, paddingTop + currentY, availableWidth, scaledHeight);
          // currentY += scaledHeight;

          let remainingHeight = scaledHeight;
          let sourceY = 0;

          while (remainingHeight > 0) {
            const chunkHeight = Math.min(availableHeight - currentY, remainingHeight);

            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = chunkHeight * (canvas.height / scaledHeight);
            
            const tempCtx = tempCanvas.getContext('2d');
            
            // Copy only the required part of the main canvas
            tempCtx.drawImage(
              canvas,
              0, (sourceY * canvas.height) / scaledHeight, // sourceX, sourceY
              canvas.width, (chunkHeight * canvas.height) / scaledHeight, // sourceWidth, sourceHeight
              0, 0, // destX, destY
              canvas.width, (chunkHeight * canvas.height) / scaledHeight // destWidth, destHeight
            );
            
            // Get image data from cropped canvas
            const chunkImgData = tempCanvas.toDataURL('image/jpeg', 1.0);
            
            // Now add this cropped image to the PDF
            pdf.addImage(
              chunkImgData,
              'JPEG',
              paddingLeft,
              paddingTop + currentY,
              availableWidth,
              chunkHeight
            );
            

            currentY += chunkHeight;
            remainingHeight -= chunkHeight;
            sourceY += chunkHeight;

            if (remainingHeight > 0) {
              pdf.addPage();
              currentY = 0;
            }
          }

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


  onWorkDurationChange(id: any) {
    this.WorkDurationId = id;
    this.GetTargetAndAchievedDetails();
    this.rejectForm.reset();
    this.FileName = '';
    this.RejectFileName = '';
    this.isRejected = false;
    this.isApproved = false;
    this.isDisclose = false;
    if(id == null){
      this.isLessthenNinetyDays = false;
      this.buildSelfAppraisalForm();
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
        if(statusId === null ||statusId === Status.Revert){
          this.isSubmitAndForwardVisible = true;
          this.selfAppraisalReportForm.enable();
        }
        else{
          this.isSubmitAndForwardVisible = false;
          this.selfAppraisalReportForm.disable();
        }
      } else {
        this.isSubmitAndForwardVisible = false; // Hide button if no valid work duration is selected
        this.selfAppraisalReportForm.disable();
      }
      this.getSelfAppraisalReportDetail();
      this.GetCRStatusDetails();
      this.selfAppraisalReportForm.reset();
      this.buildSelfAppraisalForm();
      this.workDurationChange.emit(id);
      this.getReviewingOfficerDetails();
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

  convertToDate(dateStr: string): Date | null {
    if (!dateStr) return null;
  
    // Expecting format: DD/MM/YYYY
    const [day, month, year] = dateStr.split('/').map(Number);
  
    // Create a JS Date object (month is 0-based)
    return new Date(year, month - 1, day);
  }

  onDownloadPDF() {
    this.downloadPDF({
      elementId: 'selfappraisal',
      fileName: 'self-appraisal.pdf',
      scale: 1,
      quality: 0.9
    });
  }

  get selectedWorkDuration(): string {
    if (!this.workDurationLst || !Array.isArray(this.workDurationLst)) {
      return 'N/A';
    }
  
    const selected = this.workDurationLst.find(x => x.id === this.WorkDurationId);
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

  openDocument(doc: any) {
    window.open(environment.AttachmentsPath + doc, "_blank");
  }

  successEventHandler(e: SuccessEvent) {
    if (e.response.status == 200) {
      this.FileName = e.response.body;
      this.RejectFileName = this.FileName;
      this.oparation = e.operation;
      this.removefilename = e.files[0].name.split(".")[0].toLowerCase();
      if (this.FileName !== undefined && this.FileName !== null && this.FileName !== '') {
        this.rejectForm.patchValue({
          file: JSON.stringify(this.RejectFileName)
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
        this.RejectFileName = '';
        this.rejectForm.patchValue({
          file: this.RejectFileName
        });
      }
    });
  }

  disableFutureDates = (date: Date): boolean => {
    if (!date) return false; // safety check
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date > today; // return true → disables the date
  };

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

    public allowedExtensions = ['.pdf'];
    public onSelect(event: SelectEvent): void {
      this.errorMessage = [];
      const validFiles: FileInfo[] = [];
  
      event.files.forEach(file => {
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        if (!this.allowedExtensions.includes(ext)) {
          this.errorMessage.push(`File "${file.name}" has an invalid type.`);
        } 
      });
  
    }
}
