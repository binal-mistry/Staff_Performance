import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { LoginService } from 'src/app/core/services/login.service';
import { PdfService } from 'src/app/core/services/pdf.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs';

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
          if (result.Data[0].flag == '1') {
            this.WorkDurationId = null;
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
}
