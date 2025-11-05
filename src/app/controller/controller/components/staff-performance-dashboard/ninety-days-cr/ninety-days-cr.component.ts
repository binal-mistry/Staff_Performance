import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { LoginService } from 'src/app/core/services/login.service';
import { PdfService } from 'src/app/core/services/pdf.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first, firstValueFrom } from 'rxjs';
import { OfficeLevel, Roles, Status } from 'src/app/core/enums/enums';

@Component({
  selector: 'app-ninety-days-cr',
  templateUrl: './ninety-days-cr.component.html',
  styleUrls: ['./ninety-days-cr.component.scss']
})
export class NinetyDaysCrComponent implements OnInit {

  @Input() FromDate!: number;
  @Input() ToDate!: number;
  @Input() EmployeeName!: number;
  @Input() WorkDurationId!: number;
  @Input() EmployeeId!: number;

  userid:any;
  establishmentDetail:any;
  ninetyDaysSectionFormData:any = [];
  DJDAOfficerData: any = [];
  AgriAssistanceSupervisorDetail: any = [];

  public ninetyDaysSectionForm: FormGroup = new FormGroup({});

  constructor(private toastr: ToastrService,
      private loginService: LoginService,
      private route: ActivatedRoute,
      private router: Router,
      private spinner: NgxSpinnerService,
      private pdfService: PdfService,
      private encryptionService: EncryptionService,
      private staffPerformanceDashboardService : StaffPerformanceDashboardService) { 
      this.userid = this.loginService.currentUserSubject.value.id;
      }

  ngOnInit(): void {
    this.GetAgriAssistanceSupervisorDetail();
    this.buildNinetyDaysSectionForm()

    this.ninetyDaysSectionForm.patchValue({
      aprraisalfromdate: this.FromDate,
      aprraisaltodate: this.ToDate,
      employeename: this.EmployeeName,
  })

    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      }
    });
    this.getNinetyDaysDetail();
  }

  buildNinetyDaysSectionForm(){
      this.ninetyDaysSectionForm = new FormGroup({
        aprraisalfromdate: new FormControl(null, Validators.required),
        aprraisaltodate: new FormControl(null, [Validators.required]),
        employeename: new FormControl(null, [Validators.required]),
        date: new FormControl(new Date(), [Validators.required]),
        place: new FormControl(null, [Validators.required]),
        signature: new FormControl(null, [Validators.required])
    });
  }

  SubmitDetail(){
     // Mark all form controls as touched to trigger validation messages
     Object.keys(this.ninetyDaysSectionForm.controls).forEach((key) => {
      const control = this.ninetyDaysSectionForm.get(key);
      if (control) {
        control.markAsTouched();
        control.markAsDirty();
      }
    });
    if (!this.ninetyDaysSectionForm.valid) {
      this.toastr.error("Please fill all required fields marked with *", "Error");
      return;
    }
    this.ninetyDaysSectionFormData = {
        aprraisalfromdate: this.getOnlyDate(this.ninetyDaysSectionForm.get('aprraisalfromdate')?.value),
        aprraisaltodate:  this.getOnlyDate(this.ninetyDaysSectionForm.get('aprraisaltodate')?.value),
        employeename: this.ninetyDaysSectionForm.get('employeename')?.value,
        date: this.getOnlyDate(this.ninetyDaysSectionForm.get('date')?.value),
        place: this.ninetyDaysSectionForm.get('place')?.value,
        signature: this.ninetyDaysSectionForm.get('signature')?.value
    }
    let obj={
        EstablishmentSectionDataObj: this.ninetyDaysSectionFormData,
        userid: this.userid,
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId
        }
        this.staffPerformanceDashboardService.saveNinetyDaysDetail(obj).pipe(first()).subscribe((result: any) => {
        if (result) {
          if (result.Data[0].flag > 0) {
            this.WorkDurationId = result.Data[0].flag ;
            this.SaveCRStatusDetails();
            this.toastr.success("Ninety Days CR Submmited Successfully","Success");
            this.router.navigate([`/controller/order-detail`]);
          }
        }
      });
  }

  
  getNinetyDaysDetail(){
    let obj={
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
     }
     this.staffPerformanceDashboardService.getNinetyDaysDetail(obj).pipe(first()).subscribe((result: any) => {
       
      if (result.Data != "[]" && result != null) {
        if (JSON.parse(result.Data).length > 0) {
          this.establishmentDetail = JSON.parse(result.Data);
          this.ninetyDaysSectionForm.patchValue({
            id: this.establishmentDetail[0].id,
            aprraisalfromdate: new Date(this.establishmentDetail[0].aprraisalfromdate),
            aprraisaltodate: new Date(this.establishmentDetail[0].aprraisaltodate),
            employeename: this.establishmentDetail[0].employeename,
            date: new Date(this.establishmentDetail[0].date),
            place: this.establishmentDetail[0].place,
            signature: this.establishmentDetail[0].signature,
          });
        }
      }else{
        this.establishmentDetail = null;
      }
      
    });
  }

  getOnlyDate(date: Date): string {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0'); // months are 0-based
    const year = d.getFullYear();
  
    const formatted = `${year}-${month}-${day}`;
  
    return formatted;
  }

  SaveCRStatusDetails(){

    let obj: any = {};

    obj = {
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId,
      statusid:  Status.Closed,
      userid: this.userid,
      assignedby: this.loginService.currentUserValue()?.id,
      assigneduserid: this.DJDAOfficerData[0]?.id || null,
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: Roles.Establishment,
      assignedbyofficelevel: OfficeLevel.EstablishmentTaluka, // N/A for forward
      assignedtoofficelevel: OfficeLevel.EstablishmentDivision,
    }
    const result: any = firstValueFrom(this.staffPerformanceDashboardService.SaveCRStatusDetails(obj));
    if (result) {
      this.toastr.success("CR status updated");
    }
  }

  async GetAgriAssistanceSupervisorDetail(){
    let obj= {
      employeeId: this.EmployeeId
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetAgriAssistanceSupervisorDetail(obj));
    if (result) {
      var AgriAssistanceSupervisorDetailData = JSON.parse(result.Data);
      this.AgriAssistanceSupervisorDetail  = AgriAssistanceSupervisorDetailData[0];
      this.getDJDAOfficerDetail();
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

}
