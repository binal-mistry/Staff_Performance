import { Component, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { Status, Roles } from 'src/app/core/enums/enums';
import { firstValueFrom } from 'rxjs';
import { PdfService } from '../../../../../core/services/pdf.service';
import { NgxSpinnerService } from 'ngx-spinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-self-appraisal',
  templateUrl: './self-appraisal.component.html',
  styleUrls: ['./self-appraisal.component.scss']
})
export class SelfAppraisalComponent implements OnInit {
  @Input() SelectedOfficerData: any;
  @Input() activeFormId!: number;

  userid: any;
  roleid: any;
  public selfAppraisalReportForm: FormGroup = new FormGroup({});

  EmployeeId: any = null;
  WorkDurationId: number = null;
  workDurationLst: any;
  Roles:any;
  AgriAssistanceSupervisorDetail: any;
  ReportingOfficerData: any;
  ReportingOfficerObj: any;
  isSubmitAndForwardVisible: boolean = false; // Flag to control button visibility
  FromDate:any;
  ToDate:any;
  isLessthenNinetyDays: boolean = false;

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private route: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private pdfService: PdfService,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService: StaffPerformanceDashboardService) {
    this.userid = this.loginService.currentUserSubject.value.id;
    this.roleid = this.loginService.currentUserSubject.value.role_id;
    this.Roles = Roles;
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

    // Add dynamic validation for 'dateofsubmission' based on 'assetsliabilitystatement'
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

  async initializeComponent() {
    await this.GetAgriAssistanceSupervisorDetail();
    await this.getReportingOfficerDetail();

    this.GetWorkDurationDetail();
    this.getSelfAppraisalReportDetail();
  }

  buildSelfAppraisalForm() {
    this.selfAppraisalReportForm = new FormGroup({
      id: new FormControl(null),
      taskdescription: new FormControl(null, Validators.required),
      taskallocateperiod: new FormControl(null, [Validators.required]),
      importantworkperiod: new FormControl(null, [Validators.required]),
      difficultiesfaced: new FormControl(null, [Validators.required]),
      areaofrequiredtraining: new FormControl(null, [Validators.required]),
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

  async GetWorkDurationDetail() {
    let obj = {
      employeeid: this.EmployeeId,
      formid: this.activeFormId,
      roleid: this.roleid
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.getWorkDurationDetail(obj));
    if (result) {
      this.WorkDurationId = null;
      this.workDurationLst = JSON.parse(result.Data);
      console.log(this.workDurationLst);

    }
  }

  getEstablishmentId(id: number): number | null {
    const item = this.workDurationLst.find(work => work.id === id);
    return item ? item.createdby : null;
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
      this.checkAppraisalPeriod();
    });
  }
  SaveDraftDetail() {

    if (this.WorkDurationId == null) {
      this.toastr.error("Please Select Work Duration")
      return;
    }

    if(this.selfAppraisalReportForm.invalid){
      this.toastr.error("Enter Valid details.","Error");
      return;
    }

    let obj = {
      SelfAppraisalReportData: this.selfAppraisalReportForm.value,
      userid: this.userid,
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
    }
    this.staffPerformanceDashboardService.saveSelfAppraisalReportDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.toastr.success("Selft Appraisal Detail Save Successfully", "Success");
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
      userid: this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result) {
      this.GetWorkDurationDetail();
      this.toastr.success("Reverted successfully");
    }
  }

  async forwardSelfAppraisalReportData() {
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
      userid: this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result) {
      this.GetWorkDurationDetail();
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

    const selectedDurationObj = this.workDurationLst.find((x: any) => x.id == id);
    const parts = selectedDurationObj.duration.split('-');
    const fromDate = parts[0].trim();
    const toDate = parts[1].replace(/\(.*?\)/, '').trim();
   
    this.FromDate = this.convertToDate(fromDate);
    this.ToDate = this.convertToDate(toDate);

    const selectedWorkDuration = this.workDurationLst.find((x: any) => x.id === id);
    if (selectedWorkDuration) {
      const statusId = selectedWorkDuration.statusid;
      this.isSubmitAndForwardVisible = statusId === null; // Show button if statusid is 1 or 2
    } else {
      this.isSubmitAndForwardVisible = false; // Hide button if no valid work duration is selected
    }
    this.getSelfAppraisalReportDetail();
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

}
