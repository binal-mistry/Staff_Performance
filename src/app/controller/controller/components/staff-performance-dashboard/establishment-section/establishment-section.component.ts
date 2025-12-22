import { Component, OnInit,ViewChild, Input, Output, EventEmitter, ViewEncapsulation, ElementRef } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, Validators } from '@angular/forms';
import { LeaveDetail, TrainingDetail,ReportingOfficerDetail, ReviewingOfficerDetail } from '../staff-performance-dashboard';
import { GridComponent, CellClickEvent, CreateFormGroupArgs, NumericFilterCellComponent } from '@progress/kendo-angular-grid';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { firstValueFrom } from 'rxjs';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { Status, Roles, OfficeLevel } from 'src/app/core/enums/enums';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { PdfService } from '../../../../../core/services/pdf.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { OutputDialog } from 'src/app/core/models/UserModels';

@Component({
  selector: 'app-establishment-section',
  templateUrl: './establishment-section.component.html',
  styleUrls: ['./establishment-section.component.scss']
})
export class EstablishmentSectionComponent implements OnInit {

  officePricingAAForm: FormGroup;
  officePricingASForm: FormGroup;

  numberOnly(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault();
      return false;
    }
    return true;
  }
  @ViewChild(GridComponent) private grid1!: GridComponent;
  @ViewChild(GridComponent) private grid2!: GridComponent;
  @ViewChild(GridComponent) private grid3!: GridComponent;
  @ViewChild(GridComponent) private grid4!: GridComponent;

  @Input() activeFormId!: number;
  @Output() workDurationChange = new EventEmitter<any>();
  
  public establishmentSectionForm: FormGroup = new FormGroup({});
  public establishmentLeaveForm: FormGroup = new FormGroup({});
  public establishmentTrainingForm: FormGroup = new FormGroup({});
  public reportingOfficerForm: FormGroup = new FormGroup({});
  public reviewingOfficerForm: FormGroup = new FormGroup({});

  AgriAssistanceSupervisorDetail: any = [];
  ReportingOfficerData: any = [];
  ReviewingOfficerData: any = [];
  LeaveDataLst: any =[];
  InstituteDataLst: any =[];
  AgricultureDeptList: any = [];

  OfficerData: any;
  DJDAOfficerData: any = [];
  reportingOfficerName: any;
  reviewingOfficerName: any;
  defaultItem: any = "Select";
  userid: any;
  roleid: any;
  officeId: any;
  EmployeeId: any = null;
  WorkDurationId: any = null;
  isSubmitAndForwardVisible: boolean = true; // Flag to control button visibility

  isNewReportingOfficerDetail: boolean = false;
  isNewReviewingOfficerDetail: boolean = false;
  isNewReviewingOfficer : boolean = false;
  isNewReportingOfficer: boolean = false;
  isEditReportingOfficer: boolean = false;
  isUpdateReportingOfficer: boolean = false;
  myStateData: any;
  Roles:any;
  OfficeLevel:any;
  isPDFMode = false;
  ReportingOfficerList: any = [];
  ReviewingOfficerList: any = [];
  isDisclose: boolean = false;
  isApproved: boolean = false;
  isClosed: boolean = false;
  isShowDisclose: boolean = false;
  isShowClosed: boolean = false;
  isLessthenNinetyDays: boolean = false;
  disabledDates: (date: Date) => boolean = () => false;
  currentDate: Date = new Date();

  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private route: ActivatedRoute,
    private dialogService: DialogService,
    private router: Router,
    private spinner: NgxSpinnerService,
    private pdfService: PdfService,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService) { 
      this.userid = this.loginService.currentUserSubject.value.id;
      this.roleid = this.loginService.currentUserSubject.value.role_id;
      this.officeId = this.loginService.currentUserSubject.value.office_id;
      this.Roles = Roles;
      this.OfficeLevel = OfficeLevel;
    }
  ngOnInit() {
    // this.OfficerData = history.state.data;
    const storedData = localStorage.getItem('myData');
    if (storedData) {
      this.OfficerData = JSON.parse(storedData);
    }

    if(this.roleid == Roles.Assistant || this.roleid == Roles.Superwiser){
      this.OfficerData = {
        first_name: this.loginService.currentUserValue()?.first_name,
        middle_name: this.loginService.currentUserValue()?.middle_name,
        last_name: this.loginService.currentUserValue()?.last_name,
        designation: this.loginService.currentUserValue()?.role_desg,
      }
    }
    
    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      }
    });

  //  this.GetReportingOfficerList();
  //  this.GetReviewingOfficerList();
  //   this.GetAgriAssistanceSupervisorDetail();
  //   this.buildEstablishmentSectionForm();
  //   this.buildLeaveForm();
  //   this.buildTrainingForm();
  //   this.GetWorkDurationDetail();
  //   await this.getReportingOfficerDetail();
  //   await this.getReviewingOfficerDetail();
  //   await this.getDJDAOfficerDetail();
  //   this.getLeaveType();
  //   this.getInstituteList();
  //   this.getAgricultureDepartmentList();
  //   this.getEstablishmentDetail();

  this.intializecomponent();
  }

  
  async intializecomponent(){
    this.GetReportingOfficerList();
    this.GetReviewingOfficerList();
    this.GetAgriAssistanceSupervisorDetail();

    this.buildEstablishmentSectionForm();
    this.buildLeaveForm();
    this.buildTrainingForm();
    this.buildOfficePricingForm();
    //this.buildReportingOfficerForm();
    //this.buildReViewingOfficerForm();
    this.GetWorkDurationDetail();
    await this.getReportingOfficerDetail();
    await this.getReviewingOfficerDetail();
    await this.getDJDAOfficerDetail();
    this.getLeaveType();
    this.getInstituteList();
    this.getAgricultureDepartmentList();
    this.getEstablishmentDetail();
  }
  GetReportingOfficerList(){
    this.staffPerformanceDashboardService.GetReportingOfficerList().pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.ReportingOfficerList = JSON.parse(result.Data);
        }
      }
    });
  }

  GetReviewingOfficerList(){
    this.staffPerformanceDashboardService.GetReviewingOfficerList().pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.ReviewingOfficerList = JSON.parse(result.Data);
        }
      }
    });
  }

  buildEstablishmentSectionForm(){
    var empName = this.OfficerData?.first_name + " " + this.OfficerData?.middle_name + " " + this.OfficerData?.last_name;
    this.establishmentSectionForm = new FormGroup({
      id: new FormControl(null),
      aprraisalfromdate: new FormControl(null, [Validators.required]),
      aprraisaltodate: new FormControl(null, [Validators.required]),
      employeename: new FormControl(empName, [Validators.required]),
      cadre: new FormControl("Group-C", [Validators.required]),
      birthdate: new FormControl(null, [this.noFutureDateValidator]),
     // responsiblepersonname: new FormControl(null, [Validators.required]),
      presentpost: new FormControl(this.OfficerData?.designation, [Validators.required]),
      appointmentdate: new FormControl(null, [Validators.required]),
      agriculturedepartment: new FormControl(null, [Validators.required]),
      administrativeoffice: new FormControl(null),
      reportingofficername: new FormControl(null, [Validators.required]),
      reportingofficerdesignation: new FormControl(null, [Validators.required]),
      reportingofficerfromate: new FormControl(null,[Validators.required]),
      reportingofficerto: new FormControl(null, [Validators.required]),
      reviewingofficername: new FormControl(null),
      reviewingofficerdesignation: new FormControl(null),
      reviewingofficerfromate: new FormControl(null),
      reviewingofficerto: new FormControl(null),
      date: new FormControl(new Date(), [Validators.required]),
      place: new FormControl(null, [Validators.required]),
      signature: new FormControl(null, [Validators.required])
    });
  }

  buildLeaveForm(){
    this.establishmentLeaveForm = new FormGroup({
    id: new FormControl(null),
    leavefromdate :new FormControl(null, [Validators.required]),
    leavetodate: new FormControl(null, [Validators.required]),
    leavetype: new FormControl(null, [Validators.required]),
    leavename: new FormControl(null),
    leaveremark: new FormControl(null, [Validators.required]),
    //otherreason: new FormControl(null, [Validators.required]),
    otherreasonfromdate: new FormControl(null),
    otherreasontodate: new FormControl(null),
    otherreasonleavetype: new FormControl(null),
    otherreasonremark: new FormControl(null)
  });
  }

  buildOfficePricingForm() {
   this.officePricingAAForm = new FormGroup({
      mahadbtpocratarget: new FormControl(null),
      mahakrushitarget: new FormControl(null),
      cropsaphortsaptarget: new FormControl(null),
      fruitorchardtarget: new FormControl(null),
      soilhealthtarget: new FormControl(null),
      mahadbtpocraachieved: new FormControl(null),
      mahakrushiachieved: new FormControl(null),
      cropsaphortsapachieved: new FormControl(null),
      fruitorchardachieved: new FormControl(null),
      soilhealthachieved: new FormControl(null)
    });
    this.officePricingASForm = new FormGroup({
      mahadbtpocratarget: new FormControl(null),
      mahakrushitarget: new FormControl(null),
      cropsaphortsaptarget: new FormControl(null),
      pondssoilconservationtarget: new FormControl(null),
      soilhealthtarget: new FormControl(null),
      mahadbtpocraachieved: new FormControl(null),
      mahakrushiachieved: new FormControl(null),
      cropsaphortsapachieved: new FormControl(null),
      pondssoilconservationachieved: new FormControl(null),
      soilhealthachieved: new FormControl(null)
    });
  }

  buildTrainingForm() {
    this.establishmentTrainingForm = new FormGroup({
      id: new FormControl(null),
      trainingfromdate: new FormControl(null, [Validators.required]),
      trainingtodate: new FormControl(null, [Validators.required]),
      traininginstitution: new FormControl(null, [Validators.required]),
      institutename: new FormControl(null),
      trainingsubject: new FormControl(null, [Validators.required])
    });
  }

  buildReportingOfficerForm(){
    this.reportingOfficerForm = new FormGroup({
      id: new FormControl(),
      reportingofficername: new FormControl(null, [Validators.required]),
      reportingofficerdesignation: new FormControl(null, [Validators.required]),
      reportingofficerfromate: new FormControl(null,[Validators.required]),
      reportingofficerto: new FormControl(null, [Validators.required])      
    });
  }

  buildReViewingOfficerForm(){
    this.reviewingOfficerForm = new FormGroup({
      id: new FormControl(),     
      reviewingofficername: new FormControl(null, [Validators.required]),
      reviewingofficerdesignation: new FormControl(null, [Validators.required]),
      reviewingofficerfromate: new FormControl(null, [Validators.required]),
      reviewingofficerto: new FormControl(null, [Validators.required])     
    });
  }

  // async getReportingOfficerDetail(){
  //   let obj= {
  //     role_id: this.loginService.currentUserValue().role_id || null,
  //     office_id: this.loginService.currentUserValue().office_id || null,
  //     location_id: this.loginService.currentUserValue().work_location[0]?.work_location_id || null
  //   }

  //   const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetReportingOfficerDetail(obj));
  //     debugger
  //   if (result) {
  //     this.ReportingOfficerData = JSON.parse(result.Data);
  //     var reportingOfficerObj = this.ReportingOfficerData.find(x=> x.circle_name == this.OfficerData?.circle_name);
  //     //this.gridData = process(this.OrderData, this.pageState);
  //     this.reportingOfficerName = reportingOfficerObj?.first_name ? reportingOfficerObj?.first_name: 'N/A' + " " 
  //                                 + reportingOfficerObj?.middle_name ? reportingOfficerObj?.middle_name: 'N/A' + " "
  //                                 + reportingOfficerObj?.last_name ? reportingOfficerObj?.last_name: 'N/A';
  //     //console.log(this.OrderData);
  //     this.establishmentSectionForm.patchValue({
  //       reportingofficername: this.reportingOfficerName,
  //       reportingofficerdesignation: reportingOfficerObj?.name
  //     })
  //   }
  // }
  // async getReviewingOfficerDetail() {
  //   const user = this.loginService.currentUserValue?.() ?? this.loginService.currentUserSubject?.value;
  //   let obj = {
  //     role_id: user?.role_id || null,
  //     location_id: user?.work_location?.[0]?.work_location_id || null
  //   };

  //   const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetReviewingOfficerDetail(obj));

  //   if (result && result.Data) {
  //     debugger
  //     this.ReviewingOfficerData = JSON.parse(result.Data);
  //     const reviewingOfficerObj = this.ReviewingOfficerData.find(x => x.taluka_name == this.OfficerData?.taluka_name);
  //     const sdfsdfdsf = this.ReviewingOfficerData.filter(x => x.taluka_name == this.OfficerData?.taluka_name);
  //     this.reviewingOfficerName = reviewingOfficerObj?.first_name + " " + reviewingOfficerObj?.middle_name + " " + reviewingOfficerObj?.last_name;
  //     this.establishmentSectionForm.patchValue({
  //       reviewingofficername: this.reviewingOfficerName,
  //       reviewingofficerdesignation: reviewingOfficerObj?.role_name
  //     });
  //   }
  // }

  async GetAgriAssistanceSupervisorDetail(){
    let obj= {
      employeeId: this.EmployeeId
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetAgriAssistanceSupervisorDetail(obj));
    if (result) {
      var AgriAssistanceSupervisorDetailData = JSON.parse(result.Data);
      this.AgriAssistanceSupervisorDetail  = AgriAssistanceSupervisorDetailData[0];
      this.setOfficePricingValidators();
      await this.getReportingOfficerDetail();
      await this.getReviewingOfficerDetail();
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
      var reportingOfficerObj = this.ReportingOfficerData[0];
      this.reportingOfficerName = reportingOfficerObj?.first_name  + " " + reportingOfficerObj?.middle_name  + " " + reportingOfficerObj?.last_name ;
      
      this.establishmentSectionForm.patchValue({
        reportingofficername: this.reportingOfficerName,
        reportingofficerdesignation: reportingOfficerObj?.name
      })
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
      const reviewingOfficerObj = this.ReviewingOfficerData[0];
      this.reviewingOfficerName = reviewingOfficerObj?.first_name + " " + reviewingOfficerObj?.middle_name + " " + reviewingOfficerObj?.last_name;
      this.establishmentSectionForm.patchValue({
        reviewingofficername: this.reviewingOfficerName,
        reviewingofficerdesignation: reviewingOfficerObj?.role_name
      });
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

  getLeaveType(){
    let obj={
      chk: 1
    }
    this.staffPerformanceDashboardService.GetDropDownData(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.LeaveDataLst = JSON.parse(result.Data);
        }
      }
    });
  }

  
  getInstituteList(){
    let obj={
      chk: 2
    }
    this.staffPerformanceDashboardService.GetDropDownData(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.InstituteDataLst = JSON.parse(result.Data);
        }
      }
    });
  }

  getAgricultureDepartmentList(){
    let obj={
      chk: 4
    }
    this.staffPerformanceDashboardService.GetDropDownData(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (JSON.parse(result.Data).length > 0) {
          this.AgricultureDeptList = JSON.parse(result.Data);
        }
      }
    });
  }

  LeaveData: any = [];

  public createNewLeaveDetail(): LeaveDetail {
    return new LeaveDetail();
  }
  isNewLeaveDetail: boolean = false;
  isEditLeave: boolean = false;
  isUpdateLeave: boolean = false;
  
  addNewLeaveDetail(){
    this.isNewLeaveDetail = true;
   // this.establishmentLeaveForm.reset();
  }
  


  EditHandlerLeave(data){
    this.isUpdateLeave = true;
    this.establishmentLeaveForm.patchValue({
        id: data.id,
        leavefromdate: data.leavefromdate ? new Date(data.leavefromdate) : null,
       // otherreasonfromdate: data.otherreasonfromdate,
        leavetodate: data.leavetodate ? new Date(data.leavetodate) : null,
      //  otherreasontodate: data.otherreasontodate,
        leavetype: data.leavetype,
       // otherreasonleavetype: data.otherreasonleavetype,
        leaveremark: data.leaveremark,
       // otherreasonremark: data.otherreasonremark
    })
  }

  saveLeaveData(data, grid3: GridComponent) {
    // Mark all form controls as touched to trigger validation messages
    Object.keys(this.establishmentLeaveForm.controls).forEach((key) => {
      const control = this.establishmentLeaveForm.get(key);
      if (control) {
        control.markAsTouched();
        control.markAsDirty();
      }
    });

    if (this.establishmentLeaveForm.valid) {
      if (this.establishmentLeaveForm.value.id == null) {
        const LeaveObj = {
          id: this.LeaveData.length + 1,
          leavefromdate: this.getOnlyDate(this.establishmentLeaveForm.value.leavefromdate),
          otherreasonfromdate: this.establishmentLeaveForm.value.otherreasonfromdate,
          leavetodate: this.getOnlyDate(this.establishmentLeaveForm.value.leavetodate),
          otherreasontodate: this.establishmentLeaveForm.value.otherreasontodate,
          leavetype: this.establishmentLeaveForm.value.leavetype,
          otherreasonleavetype: this.establishmentLeaveForm.value.otherreasonleavetype,
          leaveremark: this.establishmentLeaveForm.value.leaveremark,
          otherreasonremark: this.establishmentLeaveForm.value.otherreasonremark,
          leavename: this.LeaveDataLst.find(x => x.id == this.establishmentLeaveForm.value.leavetype)?.name,
          isactive: true
        };
        this.LeaveData.push(LeaveObj);
        this.isNewLeaveDetail = false;
        grid3.closeRow(undefined);
        this.isEditLeave = true;
      } else {
        const actualData = this.LeaveData.findIndex(x => x.id == this.establishmentLeaveForm.value.id);
        if (actualData != null) {
          this.LeaveData[actualData].id = this.establishmentLeaveForm.value.id;
          this.LeaveData[actualData].leavefromdate = this.establishmentLeaveForm.value.leavefromdate;
          this.LeaveData[actualData].otherreasonfromdate = this.establishmentLeaveForm.value.otherreasonfromdate;
          this.LeaveData[actualData].leavetodate = this.establishmentLeaveForm.value.leavetodate;
          this.LeaveData[actualData].otherreasontodate = this.establishmentLeaveForm.value.otherreasontodate;
          this.LeaveData[actualData].leavetype = this.establishmentLeaveForm.value.leavetype;
          this.LeaveData[actualData].otherreasonleavetype = this.establishmentLeaveForm.value.otherreasonleavetype;
          this.LeaveData[actualData].leaveremark = this.establishmentLeaveForm.value.leaveremark;
          this.LeaveData[actualData].otherreasonremark = this.establishmentLeaveForm.value.otherreasonremark;
        }
        this.LeaveData = this.LeaveData;
      }
      this.establishmentLeaveForm.reset();
    }
  }

  OnDeleteLeaveData(data, grid3){
    if(this.isNewLeaveDetail == false){
      var actualdata = this.LeaveData.find((x: any) => x.id === data.id);
      if (actualdata) {
        this.LeaveData = this.LeaveData.filter(x => x.id !== actualdata.id);
        this.toastr.success("Leave Detail Deleted successfully", 'Success');
      }
    }
    else{
      this.isNewLeaveDetail = false;
      grid3.closeRow(undefined);
    }
   
  }

  TrainingData: any = [];
  EstablishmentFormDetail: any = [];
  isNewTrainingDetail: boolean = false;
  isEdittraining: boolean = false;
  isUpdateTraining: boolean = false;
  public createNewTariningDetail(): TrainingDetail{
     return new TrainingDetail();
  }

  addNewTrainingDetail(){
    this.isNewTrainingDetail = true;
    this.establishmentTrainingForm.reset();
  }

  saveTrainingData(data, grid4: GridComponent) {
    // Mark all form controls as touched to trigger validation messages
    Object.keys(this.establishmentTrainingForm.controls).forEach((key) => {
      const control = this.establishmentTrainingForm.get(key);
      if (control) {
        control.markAsTouched();
        control.markAsDirty();
      }
    });

    if (this.establishmentTrainingForm.valid) {
      if (this.establishmentTrainingForm.value.id == null) {
        const TrainingObj = {
          id: this.TrainingData.length + 1,
          trainingfromdate: this.getOnlyDate(this.establishmentTrainingForm.value.trainingfromdate),
          trainingtodate: this.getOnlyDate(this.establishmentTrainingForm.value.trainingtodate),
          traininginstitution: this.establishmentTrainingForm.value.traininginstitution,
          trainingsubject: this.establishmentTrainingForm.value.trainingsubject,
          institutename: this.InstituteDataLst.find(x => x.id == this.establishmentTrainingForm.value.traininginstitution)?.name,
          isactive: true
        };
        this.TrainingData.push(TrainingObj);
        this.isNewTrainingDetail = false;
        grid4.closeRow(undefined);
        this.isEdittraining = true;
      } else {
        const actualData = this.TrainingData.findIndex(x => x.id == this.establishmentTrainingForm.value.id);
        if (actualData != null) {
          this.TrainingData[actualData].id = this.establishmentTrainingForm.value.id;
          this.TrainingData[actualData].trainingfromdate = this.establishmentTrainingForm.value.trainingfromdate;
          this.TrainingData[actualData].trainingtodate = this.establishmentTrainingForm.value.trainingtodate;
          this.TrainingData[actualData].traininginstitution = this.establishmentTrainingForm.value.traininginstitution;
          this.TrainingData[actualData].trainingsubject = this.establishmentTrainingForm.value.trainingsubject;
        }
        this.TrainingData = this.TrainingData;
      }
    }
  }

  EditHandlerTraining(data){
    this.isUpdateTraining = true;
    this.establishmentTrainingForm.patchValue({
        id: data.id,
        trainingfromdate: data.trainingfromdate ? new Date(data.trainingfromdate) : null,
        trainingtodate: data.trainingtodate ? new Date(data.trainingtodate) : null,
        traininginstitution: data.traininginstitution,
        trainingsubject: data.trainingsubject    
    })
  }
  OnDeleteTrainingData(data,grid4: GridComponent){
    if(this.isNewTrainingDetail == false){
      var actualdata = this.TrainingData.find((x: any) => x.id === data.id);
      if (actualdata) {
        this.TrainingData = this.TrainingData.filter(x => x.id !== actualdata.id);
        this.toastr.success("Training Detail Deleted successfully", 'Success');
      }
    }
    else{
      this.isNewTrainingDetail = false;
      grid4.closeRow(undefined);
    }
    
  }

  getEstablishmentDetail(){
    let obj={
     // userid: this.userid,
      // employeeid: this.OfficerData.id
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
     }
     this.staffPerformanceDashboardService.getEstablishmentDetail(obj).pipe(first()).subscribe((result: any) => {
       
      if (result.Data != "[]" && result != null) {
        if (JSON.parse(result.Data).length > 0) {
          var establishmentDetail = JSON.parse(result.Data);
          this.establishmentSectionForm.patchValue({
            id: establishmentDetail[0].id,
            aprraisalfromdate: new Date(establishmentDetail[0].aprraisalfromdate),
            aprraisaltodate: new Date(establishmentDetail[0].aprraisaltodate),
            employeename: this.OfficerData?.first_name + " " + this.OfficerData?.middle_name + " " + this.OfficerData?.last_name,
            cadre: establishmentDetail[0].cadre,
            birthdate: new Date(establishmentDetail[0].birthdate),
            presentpost: this.OfficerData?.designation, //establishmentDetail[0].presentpost,
            appointmentdate: new Date(establishmentDetail[0].appointmentdate),
            administrativeoffice: establishmentDetail[0].administrativeoffice,
            reportingofficername: establishmentDetail[0].reportingofficername,
            reportingofficerdesignation: establishmentDetail[0].reportingofficerdesignation,
            reportingofficerfromate: new Date(establishmentDetail[0].reportingofficerfromate),
            reportingofficerto: new Date(establishmentDetail[0].reportingofficerto),
            reviewingofficername: establishmentDetail[0].reviewingofficername,
            reviewingofficerdesignation: establishmentDetail[0].reviewingofficerdesignation,
            reviewingofficerfromate: new Date(establishmentDetail[0].reviewingofficerfromate),
            reviewingofficerto: new Date(establishmentDetail[0].reviewingofficerto),
            date: new Date(establishmentDetail[0].date),
            place: establishmentDetail[0].place,
            signature: establishmentDetail[0].signature,
            agriculturedepartment: establishmentDetail[0].agriculturedepartment
          });

          this.officePricingAAForm.patchValue({
            mahadbtpocratarget: establishmentDetail[0].mahadbtpocratarget_aa,
            mahakrushitarget: establishmentDetail[0].mahakrushitarget_aa,
            cropsaphortsaptarget: establishmentDetail[0].cropsaphortsaptarget_aa,
            fruitorchardtarget: establishmentDetail[0].fruitorchardtarget_aa,
            soilhealthtarget: establishmentDetail[0].soilhealthtarget_aa,
            mahadbtpocraachieved: establishmentDetail[0].mahadbtpocraachieved_aa,
            mahakrushiachieved: establishmentDetail[0].mahakrushiachieved_aa,
            cropsaphortsapachieved: establishmentDetail[0].cropsaphortsapachieved_aa,
            fruitorchardachieved: establishmentDetail[0].fruitorchardachieved_aa,
            soilhealthachieved: establishmentDetail[0].soilhealthachieved_aa
          });

          this.officePricingASForm.patchValue({
            mahadbtpocratarget: establishmentDetail[0].mahadbtpocratarget_as,
            mahakrushitarget: establishmentDetail[0].mahakrushitarget_as,
            cropsaphortsaptarget: establishmentDetail[0].cropsaphortsaptarget_as,
            pondssoilconservationtarget: establishmentDetail[0].pondssoilconservationtarget_as,
            soilhealthtarget: establishmentDetail[0].soilhealthtarget_as,
            mahadbtpocraachieved: establishmentDetail[0].mahadbtpocraachieved_as,
            mahakrushiachieved: establishmentDetail[0].mahakrushiachieved_as,
            cropsaphortsapachieved: establishmentDetail[0].cropsaphortsapachieved_as,
            pondssoilconservationachieved: establishmentDetail[0].pondssoilconservationachieved_as,
            soilhealthachieved: establishmentDetail[0].soilhealthachieved_as
          });
          
          this.isDisclose =  establishmentDetail[0].isdisclose;
          this.isClosed = establishmentDetail[0].isclosed;
          this.isShowDisclose = establishmentDetail[0].isshowdisclose;
          this.isShowClosed = establishmentDetail[0].isshowclosed;
          if(this.isDisclose){
            this.getSelfAppraisalReportDetail();
          }
          var leaveObj = {
            employeeid: establishmentDetail[0].id            
          }
          this.staffPerformanceDashboardService.getEstablishmentLeaveDetail(leaveObj).pipe(first()).subscribe((result: any) => {
            if (result) {
              if (JSON.parse(result.Data).length > 0) {
                this.LeaveData = JSON.parse(result.Data);

              this.establishmentLeaveForm.patchValue({
                otherreasonfromdate: this.LeaveData[0].otherreasonfromdate != null ? new Date(this.LeaveData[0].otherreasonfromdate) : null,
                otherreasontodate: this.LeaveData[0].otherreasontodate != null ? new Date(this.LeaveData[0].otherreasontodate) : null,
                otherreasonleavetype: this.LeaveData[0].otherreasonleavetype,
                otherreasonremark: this.LeaveData[0].otherreasonremark
           });

              }
            }
          });

          this.staffPerformanceDashboardService.getEstablishmentTrainingDetail(leaveObj).pipe(first()).subscribe((result: any) => {
            if (result) {
              if (JSON.parse(result.Data).length > 0) {
                this.TrainingData = JSON.parse(result.Data);
              }
            }
          });
        }
      }else{
        // this.ResetForms();
      }
    });
    this.checkAppraisalPeriod();
  }
 
  isSubmitAndForwardEnabled: boolean = false;

  OnSubmitAndForwardClick(){
    this.isSubmitAndForwardEnabled = true;
    this.SaveDraftDetail();
  }

  async SubmitAndForwardDetail(){

    if (this.WorkDurationId == null) {
      this.toastr.error("Please Select Work Duration")
      return;
    }

    const obj = {
      employeeid:this.EmployeeId,
      formid:this.activeFormId,
      workdurationid:this.WorkDurationId,
      statusid: Status.Forward,
      assignedby:this.loginService.currentUserValue()?.id,
      assigneduserid:this.EmployeeId,
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: this.AgriAssistanceSupervisorDetail?.role_id || null,
      assignedbyofficelevel: OfficeLevel.EstablishmentTaluka,
      assignedtoofficelevel: null, // N/A for forward
      userid:this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result.Data[0].flag === 1) {
      this.GetWorkDurationDetail();
      this.toastr.success("Details Forwarded successfully");
      this.router.navigate([`/controller/order-detail`]);
    }
  }

  async SaveDiscloseDetail(){

   // const input = value.target as HTMLInputElement;

    const dialog: DialogRef = this.dialogService.open({
      title: 'Disclose Confirmation',
      content: 'Are you sure you want to disclose details? Once disclosed, you cannot change it.',
      actions: [{ text: 'Cancel' }, { text: 'Yes', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe(async (resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Yes') {

        
        this.isDisclose = true;

        let obj = {
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          isdisclose: this.isDisclose
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveDiscloseDetail(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("Details Disclosed successfully");
          this.SaveCRStatusDetails('Disclose');
          this.router.navigate([`/controller/order-detail`]);
        }

      }else {
        this.isDisclose = this.isDisclose;
      }
    });
  }

  
  async SaveCloseDetail(){

    const dialog: DialogRef = this.dialogService.open({
      title: 'Close CR Confirmation',
      content: 'Are you sure you want to close this CR?',
      actions: [{ text: 'Cancel' }, { text: 'Yes', primary: true }],
      width: 450,
      height: 175,
      minWidth: 250,
    });
    dialog.result.subscribe(async (resp: any) => {
      const result = resp as OutputDialog;
      if (result.text === 'Yes') {

        
        this.isClosed = true;

        let obj = {
          employeeid: this.EmployeeId,
          userid: this.userid,
          workdurationid: this.WorkDurationId,
          isclose: this.isClosed
        };

        let result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveCloseDetail(obj));
        if (result.Data[0].flag === 1) {
          this.toastr.success("CR Closed successfully");
          this.SaveCRStatusDetails('Close');
          this.router.navigate([`/controller/order-detail`]);
        }

      }else {
        this.isClosed = this.isClosed;
      }
    });
  }


  async SaveCRStatusDetails(CRName: string){

    let obj: any = {};

    if(CRName == 'Close'){
      obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid:  Status.Closed,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.DJDAOfficerData[0]?.id || null,
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: Roles.Establishment,
        assignedbyofficelevel: OfficeLevel.EstablishmentTaluka, // N/A for forward
        assignedtoofficelevel: OfficeLevel.EstablishmentDivision,
        userid: this.loginService.currentUserValue()?.id
      }
    }
    else if(CRName == 'Disclose'){
       obj = {
        employeeid: this.EmployeeId,
        workdurationid: this.WorkDurationId,
        statusid:  Status.Disclosed,
        assignedby: this.loginService.currentUserValue()?.id,
        assigneduserid: this.AgriAssistanceSupervisorDetail?.id || null,
        assignedbyroleid: this.loginService.currentUserValue()?.role_id,
        assignedtoroleid: this.AgriAssistanceSupervisorDetail?.role_id || null,
        assignedbyofficelevel: OfficeLevel.EstablishmentTaluka, // N/A for forward
        assignedtoofficelevel: OfficeLevel.EstablishmentDivision,
        userid: this.loginService.currentUserValue()?.id
      }
    }


    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveCRStatusDetails(obj));
    if (result) {
      this.toastr.success("CR status updated");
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
          
          this.isApproved = appraisalRptDetail[0].isapproved;
        }
      }
    });
  }

  public achievedNotGreaterThanTarget(targetKey: string, achievedKey: string) {
    return (group: FormGroup) => {
      const target = group.get(targetKey)?.value;
      const achieved = group.get(achievedKey)?.value;
      if (target != null && achieved != null && achieved > target) {
        group.get(achievedKey)?.setErrors({ achievedGreaterThanTarget: true });
      } else {
        // Only clear this specific error, not all errors
        const errors = group.get(achievedKey)?.errors;
        if (errors && errors['achievedGreaterThanTarget']) {
          delete errors['achievedGreaterThanTarget'];
          if (Object.keys(errors).length === 0) {
            group.get(achievedKey)?.setErrors(null);
          } else {
            group.get(achievedKey)?.setErrors(errors);
          }
        }
      }
      return null;
    };
  }

  setOfficePricingValidators() {
    // Clear all validators first
    Object.keys(this.officePricingAAForm.controls).forEach(key => {
      const control = this.officePricingAAForm.get(key);
      if (control) {
        control.clearValidators();
        control.updateValueAndValidity();
      }
    });
    Object.keys(this.officePricingASForm.controls).forEach(key => {
      const control = this.officePricingASForm.get(key);
      if (control) {
        control.clearValidators();
        control.updateValueAndValidity();
      }
    });

    // Remove all group-level validators
    this.officePricingAAForm.setValidators(null);
    this.officePricingASForm.setValidators(null);

    if (this.AgriAssistanceSupervisorDetail && this.AgriAssistanceSupervisorDetail.role_id == Roles.Assistant) {
      // Set required and custom achieved <= target validators for AA
      this.officePricingAAForm.get('mahadbtpocratarget')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('mahadbtpocraachieved')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('mahakrushitarget')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('mahakrushiachieved')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('cropsaphortsaptarget')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('cropsaphortsapachieved')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('fruitorchardtarget')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('fruitorchardachieved')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('soilhealthtarget')?.setValidators([Validators.required]);
      this.officePricingAAForm.get('soilhealthachieved')?.setValidators([Validators.required]);
      this.officePricingAAForm.setValidators([
        this.achievedNotGreaterThanTarget('mahadbtpocratarget', 'mahadbtpocraachieved'),
        this.achievedNotGreaterThanTarget('mahakrushitarget', 'mahakrushiachieved'),
        this.achievedNotGreaterThanTarget('cropsaphortsaptarget', 'cropsaphortsapachieved'),
        this.achievedNotGreaterThanTarget('fruitorchardtarget', 'fruitorchardachieved'),
        this.achievedNotGreaterThanTarget('soilhealthtarget', 'soilhealthachieved'),
      ]);
      this.officePricingAAForm.updateValueAndValidity();
    } else if (this.AgriAssistanceSupervisorDetail && this.AgriAssistanceSupervisorDetail.role_id == Roles.Superwiser) {
      // Set required and custom achieved <= target validators for AS
      this.officePricingASForm.get('mahadbtpocratarget')?.setValidators([Validators.required]);
      this.officePricingASForm.get('mahadbtpocraachieved')?.setValidators([Validators.required]);
      this.officePricingASForm.get('mahakrushitarget')?.setValidators([Validators.required]);
      this.officePricingASForm.get('mahakrushiachieved')?.setValidators([Validators.required]);
      this.officePricingASForm.get('cropsaphortsaptarget')?.setValidators([Validators.required]);
      this.officePricingASForm.get('cropsaphortsapachieved')?.setValidators([Validators.required]);
      this.officePricingASForm.get('pondssoilconservationtarget')?.setValidators([Validators.required]);
      this.officePricingASForm.get('pondssoilconservationachieved')?.setValidators([Validators.required]);
  //    this.officePricingASForm.get('soilhealthtarget')?.setValidators([Validators.required]);
  //    this.officePricingASForm.get('soilhealthachieved')?.setValidators([Validators.required]);
      this.officePricingASForm.setValidators([
        this.achievedNotGreaterThanTarget('mahadbtpocratarget', 'mahadbtpocraachieved'),
        this.achievedNotGreaterThanTarget('mahakrushitarget', 'mahakrushiachieved'),
        this.achievedNotGreaterThanTarget('cropsaphortsaptarget', 'cropsaphortsapachieved'),
        this.achievedNotGreaterThanTarget('pondssoilconservationtarget', 'pondssoilconservationachieved'),
     //   this.achievedNotGreaterThanTarget('soilhealthtarget', 'soilhealthachieved'),
      ]);
      this.officePricingASForm.updateValueAndValidity();
    }
  }

  SaveDraftDetail(){
    // Validate Work Duration Selection
    const isFutureBirthDate = this.noFutureDateValidator(this.establishmentSectionForm.get('birthdate'));
    if(isFutureBirthDate){
      this.toastr.error("Birth Date cannot be a future date.");
      return;
    }
    if (this.WorkDurationId == null 
      && ((this.establishmentSectionForm.get('aprraisalfromdate')?.value == null
      && this.establishmentSectionForm.get('aprraisaltodate')?.value == null)
      || (this.establishmentSectionForm.get('aprraisalfromdate')?.value != null
      && this.establishmentSectionForm.get('aprraisaltodate')?.value == null)
      || (this.establishmentSectionForm.get('aprraisalfromdate')?.value == null
      && this.establishmentSectionForm.get('aprraisaltodate')?.value != null))
      ) {
      this.toastr.error("Please Select Work Duration")
      return;
    }

    // Validate office pricing forms based on role_id
    if (this.AgriAssistanceSupervisorDetail?.role_id == Roles.Assistant) {
      this.officePricingAAForm.markAllAsTouched();
      if (this.officePricingAAForm.invalid) {
        // Check for achieved > target errors
        const controls = this.officePricingAAForm.controls;
        const achievedTargetPairs = [
          { target: 'mahadbtpocratarget', achieved: 'mahadbtpocraachieved', label: 'महाडीबीटी/पोक्रा' },
          { target: 'mahakrushitarget', achieved: 'mahakrushiachieved', label: 'महाकृषी' },
          { target: 'cropsaphortsaptarget', achieved: 'cropsaphortsapachieved', label: 'क्रॉपसॅप/हॉर्टसॅप' },
          { target: 'fruitorchardtarget', achieved: 'fruitorchardachieved', label: 'फळबाग' },
          { target: 'soilhealthtarget', achieved: 'soilhealthachieved', label: 'मृदा आरोग्य' }
        ];
        for (const pair of achievedTargetPairs) {
          const achievedControl = controls[pair.achieved];
          if (achievedControl && achievedControl.errors && achievedControl.errors['achievedGreaterThanTarget']) {
            this.toastr.error(`"${pair.label}" मध्ये प्राप्त मूल्य लक्ष्यापेक्षा जास्त असू शकत नाही.`);
            return;
          }
        }
        this.toastr.error('Please fill all required fields in कार्यालयीन मुल्य निर्धारण - AA');
        return;
      }
    } else if (this.AgriAssistanceSupervisorDetail?.role_id == Roles.Superwiser) {
      this.officePricingASForm.markAllAsTouched();
      if (this.officePricingASForm.invalid) {
        // Check for achieved > target errors
        const controls = this.officePricingASForm.controls;
        const achievedTargetPairs = [
          { target: 'mahadbtpocratarget', achieved: 'mahadbtpocraachieved', label: 'महाडीबीटी/पोक्रा' },
          { target: 'mahakrushitarget', achieved: 'mahakrushiachieved', label: 'महाकृषी' },
          { target: 'cropsaphortsaptarget', achieved: 'cropsaphortsapachieved', label: 'क्रॉपसॅप/हॉर्टसॅप' },
          { target: 'pondssoilconservationtarget', achieved: 'pondssoilconservationachieved', label: 'तलाव/मृदा संवर्धन' },
          { target: 'soilhealthtarget', achieved: 'soilhealthachieved', label: 'मृदा आरोग्य' }
        ];
        for (const pair of achievedTargetPairs) {
          const achievedControl = controls[pair.achieved];
          if (achievedControl && achievedControl.errors && achievedControl.errors['achievedGreaterThanTarget']) {
            this.toastr.error(`"${pair.label}" मध्ये प्राप्त मूल्य लक्ष्यापेक्षा जास्त असू शकत नाही.`);
            return;
          }
        }
        this.toastr.error('Please fill all required fields in कार्यालयीन मुल्य निर्धारण - AS');
        return;
      }
    }

     if(this.LeaveData.length == 0){
      let obj = {
        otherreasonfromdate : this.establishmentLeaveForm.value.otherreasonfromdate != null ? this.getOnlyDate(this.establishmentLeaveForm.value.otherreasonfromdate) : null,
        otherreasontodate :this.establishmentLeaveForm.value.otherreasontodate != null ? this.getOnlyDate(this.establishmentLeaveForm.value.otherreasontodate) : null,
        otherreasonleavetype : this.establishmentLeaveForm.value.otherreasonleavetype,
        otherreasonremark : this.establishmentLeaveForm.value.otherreasonremark    
      }
      this.LeaveData.push(obj);
     }
     else{
      this.LeaveData.forEach(element => {
        element.otherreasonfromdate = this.establishmentLeaveForm.value.otherreasonfromdate != null ? this.getOnlyDate(this.establishmentLeaveForm.value.otherreasonfromdate) : null,
        element.otherreasontodate = this.establishmentLeaveForm.value.otherreasontodate != null ? this.getOnlyDate(this.establishmentLeaveForm.value.otherreasontodate): null, 
        element.otherreasonleavetype = this.establishmentLeaveForm.value.otherreasonleavetype,
        element.otherreasonremark = this.establishmentLeaveForm.value.otherreasonremark         
    });
  }
    
    this.EstablishmentFormDetail = {
      id: this.establishmentSectionForm.get('id')?.value,
      aprraisalfromdate: this.getOnlyDate(this.establishmentSectionForm.get('aprraisalfromdate')?.value),
      aprraisaltodate: this.getOnlyDate(this.establishmentSectionForm.get('aprraisaltodate')?.value),
      employeename: this.establishmentSectionForm.get('employeename')?.value,
      cadre: this.establishmentSectionForm.get('cadre')?.value,
      birthdate: this.getOnlyDate(this.establishmentSectionForm.get('birthdate')?.value),
      presentpost: this.establishmentSectionForm.get('presentpost')?.value,
      appointmentdate: this.getOnlyDate(this.establishmentSectionForm.get('appointmentdate')?.value),
      agriculturedepartment: this.establishmentSectionForm.get('agriculturedepartment')?.value,
      administrativeoffice: this.establishmentSectionForm.get('administrativeoffice')?.value,
      reportingofficername: this.establishmentSectionForm.get('reportingofficername')?.value,
      reportingofficerdesignation: this.establishmentSectionForm.get('reportingofficerdesignation')?.value,
      reportingofficerfromate: this.getOnlyDate(this.establishmentSectionForm.get('reportingofficerfromate')?.value),
      reportingofficerto: this.getOnlyDate(this.establishmentSectionForm.get('reportingofficerto')?.value),
      reviewingofficername: this.establishmentSectionForm.get('reviewingofficername')?.value,
      reviewingofficerdesignation: this.establishmentSectionForm.get('reviewingofficerdesignation')?.value,
      reviewingofficerfromate: this.getOnlyDate(this.establishmentSectionForm.get('reviewingofficerfromate')?.value),
      reviewingofficerto: this.getOnlyDate(this.establishmentSectionForm.get('reviewingofficerto')?.value),
      date: this.getOnlyDate(this.establishmentSectionForm.get('date')?.value),
      place: this.establishmentSectionForm.get('place')?.value,
      signature: this.establishmentSectionForm.get('signature')?.value,
    }

     let obj={
      EstablishmentSectionDataObj: this.EstablishmentFormDetail,
      EstablishnemtTrainingObj:  this.TrainingData, //this.establishmentTrainingForm.value,
      EstablishnemtLeaveObj: this.LeaveData,// this.establishmentLeaveForm.value
      OfficePricingDeterminationAAObj: this.officePricingAAForm.value,
      OfficePricingDeterminationASObj: this.officePricingASForm.value,
      userid: this.userid,
      // employeeid: this.OfficerData.id
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId
     }
     this.staffPerformanceDashboardService.saveEstablishmentDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        if (result.Data[0].flag == '1') {
          this.WorkDurationId = result.Data[0].workdurationid;
          this.GetWorkDurationDetail();
          this.getEstablishmentDetail();
          this.toastr.success("Establishment Detail Save Successfully","Success");
          //this.router.navigate([`/controller/order-detail`]);

          if(this.isSubmitAndForwardEnabled){
            this.SubmitAndForwardDetail();
          }
        }
      }
    });
  }
  onOfficerTabSelect(event: any) {
    
    //  on load crop details  
    

   // }
    //this.cropDetailsMapFlage = false;
  }
  onLeaveTabSelect(tab){
   if(tab.index == 0)
   { 
     this.establishmentLeaveForm.controls['otherreasonfromdate'].clearValidators();
     this.establishmentLeaveForm.controls['otherreasonfromdate'].updateValueAndValidity();   

     this.establishmentLeaveForm.controls['otherreasontodate'].clearValidators();
     this.establishmentLeaveForm.controls['otherreasontodate'].updateValueAndValidity();   

     this.establishmentLeaveForm.controls['otherreasonleavetype'].clearValidators();
     this.establishmentLeaveForm.controls['otherreasonleavetype'].updateValueAndValidity();   

     this.establishmentLeaveForm.controls['otherreasonremark'].clearValidators();
     this.establishmentLeaveForm.controls['otherreasonremark'].updateValueAndValidity();   

     this.establishmentLeaveForm.controls['leavefromdate'].setValidators([Validators.required]);;
     this.establishmentLeaveForm.controls['leavefromdate'].updateValueAndValidity();

     this.establishmentLeaveForm.controls['leavetodate'].setValidators([Validators.required]);;
     this.establishmentLeaveForm.controls['leavetodate'].updateValueAndValidity();

     this.establishmentLeaveForm.controls['leavetype'].setValidators([Validators.required]);;
     this.establishmentLeaveForm.controls['leavetype'].updateValueAndValidity();

     this.establishmentLeaveForm.controls['leaveremark'].setValidators([Validators.required]);;
     this.establishmentLeaveForm.controls['leaveremark'].updateValueAndValidity();
   }
   else if (tab.index == 1){
    this.establishmentLeaveForm.controls['otherreasonfromdate'].setValidators([Validators.required]);
    this.establishmentLeaveForm.controls['otherreasonfromdate'].updateValueAndValidity();   

    this.establishmentLeaveForm.controls['otherreasontodate'].setValidators([Validators.required]);
    this.establishmentLeaveForm.controls['otherreasontodate'].updateValueAndValidity();   

    this.establishmentLeaveForm.controls['otherreasonleavetype'].setValidators([Validators.required]);
    this.establishmentLeaveForm.controls['otherreasonleavetype'].updateValueAndValidity();   

    this.establishmentLeaveForm.controls['otherreasonremark'].setValidators([Validators.required]);
    this.establishmentLeaveForm.controls['otherreasonremark'].updateValueAndValidity();   

    this.establishmentLeaveForm.controls['leavefromdate'].clearValidators();
    this.establishmentLeaveForm.controls['leavefromdate'].updateValueAndValidity();

    this.establishmentLeaveForm.controls['leavetodate'].clearValidators();
    this.establishmentLeaveForm.controls['leavetodate'].updateValueAndValidity();

    this.establishmentLeaveForm.controls['leavetype'].clearValidators();
    this.establishmentLeaveForm.controls['leavetype'].updateValueAndValidity();

    this.establishmentLeaveForm.controls['leaveremark'].clearValidators();
    this.establishmentLeaveForm.controls['leaveremark'].updateValueAndValidity();
   }
  }

  public createNewReportingOfficerDetail(): ReportingOfficerDetail {
    return new ReportingOfficerDetail();
  }

  addNewReportingOfficerDetail(){
    this.isNewReportingOfficerDetail = true;
    this.reportingOfficerForm.reset();
  }

  saveReportingOfficerData(data, grid1: GridComponent){
    if (this.reportingOfficerForm.valid) {
      if(this.reportingOfficerForm.value.id == null){
      var reportingOfficerObj = {
        id: this.ReportingOfficerData.length + 1,
        reportingofficername: this.reportingOfficerForm.value.reportingofficername,
        reportingofficerdesignation: this.reportingOfficerForm.value.reportingofficerdesignation,
        reportingofficerfromate: this.reportingOfficerForm.value.reportingofficerfromate,
        reportingofficerto: this.reportingOfficerForm.value.reportingofficerto,
        isactive: true
      }
      this.ReportingOfficerData.push(reportingOfficerObj);
      this.isNewReportingOfficer = false;
      grid1.closeRow(undefined);
     // this.toastr.success("Trading Quantity Details Save successfully", 'Success');
      this.isEditReportingOfficer = true;
    }
    else{
      var actualData=this.ReportingOfficerData.findIndex(x=>x.id == this.reportingOfficerForm.value.id);
      if(actualData != null){
        this.ReportingOfficerData[actualData].id = this.reportingOfficerForm.value.id;
        this.ReportingOfficerData[actualData].reportingofficername =  this.reportingOfficerForm.value.quater,
        this.ReportingOfficerData[actualData].reportingofficerdesignation = this.reportingOfficerForm.value.commodity,
        this.ReportingOfficerData[actualData].reportingofficerfromate=  this.reportingOfficerForm.value.unit,
        this.ReportingOfficerData[actualData].reportingofficerto =  this.reportingOfficerForm.value.quantity       
       }
     this.ReportingOfficerData = this.ReportingOfficerData;
    }    
    }
  }
  EditHandlerReportingOfficer(data){
    this.isUpdateReportingOfficer = true;
     this.reportingOfficerForm.patchValue({
         id: data.id,
         reportingofficername: data.reportingofficername,
         reportingofficerdesignation: data.reportingofficerdesignation,
         reportingofficerfromate: data.reportingofficerfromate,
         reportingofficerto: data.reportingofficerto        
     })
  }
  OnDeleteReportingOfficerData(data){
    var actualdata = this.ReportingOfficerData.find((x: any) => x.id === data.id);
    if (actualdata) {
      this.ReportingOfficerData = this.ReportingOfficerData.filter(x => x.id !== actualdata.id);
      this.toastr.success("Deleted successfully", 'Success');
    }
  }


  public createNewReviewingOfficerDetail(): ReviewingOfficerDetail {
    return new ReviewingOfficerDetail();
  }

  addNewReviewingOfficerDetail(){
    this.isNewReviewingOfficerDetail = true;
    this.reviewingOfficerForm.reset();
  }

  saveReviewingOfficerData(data, grid2: GridComponent){
    if (this.reportingOfficerForm.valid) {
      if(this.reportingOfficerForm.value.id == null){
      var reviewingOfficerObj = {
        id: this.ReviewingOfficerData.length + 1,
        reviewingofficername: this.reviewingOfficerForm.value.reviewingofficername,
        reviewingofficerdesignation: this.reviewingOfficerForm.value.reviewingofficerdesignation,
        reviewingofficerfromate: this.reviewingOfficerForm.value.reviewingofficerfromate,
        reviewingofficerto: this.reviewingOfficerForm.value.reviewingofficerto,
        isactive: true
      }
      this.ReviewingOfficerData.push(reviewingOfficerObj);
      this.isNewReviewingOfficer = false;
      grid2.closeRow(undefined);
     // this.toastr.success("Trading Quantity Details Save successfully", 'Success');
      this.isEditReportingOfficer = true;
    }
    else{
      var actualData=this.ReportingOfficerData.findIndex(x=>x.id == this.reportingOfficerForm.value.id);
      if(actualData != null){
        this.ReportingOfficerData[actualData].id = this.reportingOfficerForm.value.id;
        this.ReportingOfficerData[actualData].reportingofficername =  this.reportingOfficerForm.value.quater,
        this.ReportingOfficerData[actualData].reportingofficerdesignation = this.reportingOfficerForm.value.commodity,
        this.ReportingOfficerData[actualData].reportingofficerfromate=  this.reportingOfficerForm.value.unit,
        this.ReportingOfficerData[actualData].reportingofficerto =  this.reportingOfficerForm.value.quantity       
       }
     this.ReportingOfficerData = this.ReportingOfficerData;
    }    
    }
  }
  EditHandlerReviewingOfficer(data){

  }
  OnDeleteReviewingOfficerData(data){

  }

  workDurationLst:any;
  selectedDuration: any;

  GetWorkDurationDetail(){
    let obj={
      // employeeid: this.OfficerData != undefined && this.OfficerData.id > 0 ? this.OfficerData.id : this.userid
      employeeid: this.EmployeeId,
      formid: this.activeFormId,
      roleid: this.roleid,
      officeId: this.officeId
    }
     this.staffPerformanceDashboardService.getWorkDurationDetail(obj).pipe(first()).subscribe((result: any) => {
      if (result) {
        this.workDurationLst = JSON.parse(result.Data);

        // Calculate disabled dates based on workDurationLst
        const enabledRanges = this.workDurationLst.map((duration: any) => {
          const parts = duration.duration.split('-');
          const fromDate = this.convertToDate(parts[0].trim());
          const toDate = this.convertToDate(parts[1].replace(/\(.*?\)/, '').trim());
          return { fromDate, toDate };
        });

        this.disabledDates = (date: Date): boolean => {
          return enabledRanges.some(range => date >= range.fromDate && date <= range.toDate);
        };

      }
    });
  }

  ChangeDisabledDates(){
    
    this.disabledDates = (date: Date): boolean => {

      const enabledRanges = this.workDurationLst.map((duration: any) => {
          const parts = duration.duration.split('-');
          const fromDate = this.convertToDate(parts[0].trim());
          const toDate = this.convertToDate(parts[1].replace(/\(.*?\)/, '').trim());
          return { fromDate, toDate, id: duration.id };
        });

      return enabledRanges.some(range => {

        // Skip disabling the range whose id matches AND submit/forward is visible
        if (range.id === this.WorkDurationId && this.isSubmitAndForwardVisible) {
          return false; // Do NOT disable this date
        }
        // Disable all other ranges
        return date >= range.fromDate && date <= range.toDate;
      });
    };
  }

  onWorkDurationChange(id: any) {
    this.WorkDurationId = id;
    this.ChangeDisabledDates();
    if(id == null){
      this.establishmentSectionForm.enable();
      this.establishmentTrainingForm.enable();
      this.establishmentLeaveForm.enable();
      this.isLessthenNinetyDays = false;
      this.intializecomponent();
      this.TrainingData = [];
      this.LeaveData = [];
      this.isSubmitAndForwardVisible = true;
     
    }
    else{
      const selectedDurationObj = this.workDurationLst.find((x: any) => x.id == id);
      const parts = selectedDurationObj.duration.split('-');
      const fromDate = parts[0].trim();
      const toDate = parts[1].replace(/\(.*?\)/, '').trim();
      this.establishmentSectionForm.patchValue({
        aprraisalfromdate: this.convertToDate(fromDate),
        aprraisaltodate: this.convertToDate(toDate)
      });
  
      const selectedWorkDuration = this.workDurationLst.find((x: any) => x.id === id);
      if (selectedWorkDuration) {
        const statusId = selectedWorkDuration.statusid;
        if(statusId === null || statusId === Status.Revert){
          this.isSubmitAndForwardVisible = true;
          this.establishmentSectionForm.enable();
          this.establishmentTrainingForm.enable();
          this.establishmentLeaveForm.enable();
          this.officePricingAAForm.enable();
        }
        else{
          this.isSubmitAndForwardVisible = false;
          this.establishmentSectionForm.disable();
          this.establishmentTrainingForm.disable();
          this.establishmentLeaveForm.disable();
          this.officePricingAAForm.disable();
        }
      } else {
        this.isSubmitAndForwardVisible = false; // Hide button if no valid work duration is selected
        this.establishmentSectionForm.disable();
        this.establishmentTrainingForm.disable();
        this.establishmentLeaveForm.disable();
        this.officePricingAAForm.disable();
      }

      this.workDurationChange.emit(id);
      this.getEstablishmentDetail();
    }
    
  }

  convertToDate(dateStr: string): Date | null {
    if (!dateStr) return null;
  
    // Expecting format: DD/MM/YYYY
    const [day, month, year] = dateStr.split('/').map(Number);
  
    // Create a JS Date object (month is 0-based)
    return new Date(year, month - 1, day);
  }
  

  ResetForms(){
    this.establishmentSectionForm.reset();
    this.establishmentLeaveForm.reset();
    this.establishmentTrainingForm.reset();
    this.reportingOfficerForm.reset();
    this.reviewingOfficerForm.reset();
    this.LeaveData = [];
    this.TrainingData = [];
    this.buildEstablishmentSectionForm();
    this.buildLeaveForm();
    this.buildTrainingForm();
    this.buildReportingOfficerForm();
    this.buildReViewingOfficerForm();
    this.getReportingOfficerDetail();
  }

  checkDateValidation(date, id){
    if(id == null){
      if (date && this.establishmentSectionForm.get('aprraisalfromdate').value > date) {
        document.getElementById('aprraisaltodate').style.border = 'solid 1px red';
        this.toastr.error("To date should be grater than from date","Error");
     }
     else
       document.getElementById('aprraisaltodate').style.border = 'gray';
       this.checkAppraisalPeriod();
    }
    if(id == 6){
      if (date && this.establishmentSectionForm.get('reportingofficerfromate').value > date) {
        document.getElementById('reportingofficerto').style.border = 'solid 1px red';
        this.toastr.error("To date should be grater than from date","Error");
     }
     else
       document.getElementById('reportingofficerto').style.border = 'gray';
    }
    if(id == 7){
     if (date && this.establishmentSectionForm.get('reviewingofficerfromate').value > date) {
         document.getElementById('reviewingofficerto').style.border = 'solid 1px red';
         this.toastr.error("To date should be grater than from date","Error");
      }
      else
        document.getElementById('reviewingofficerto').style.border = 'gray';
    }

    //table no 8
    if(id == 8){
      if (date && this.establishmentLeaveForm.get('otherreasonfromdate').value > date) {
        document.getElementById('otherreasontodate').style.border = 'solid 1px red';
        this.toastr.error("To date should be grater than from date","Error");
      }
      else
        document.getElementById('otherreasontodate').style.border = 'gray';
 
      if (date && this.establishmentLeaveForm.get('leavefromdate').value > date) {
          document.getElementById('leavetodate').style.border = 'solid 1px red';
          this.toastr.error("To date should be grater than from date","Error");
      }
      else
        document.getElementById('leavetodate').style.border = 'gray';
    }
    
    //table no 9
    if(id == 9){
      if (date && this.establishmentTrainingForm.get('trainingfromdate').value > date) {
        document.getElementById('trainingtodate').style.border = 'solid 1px red';
        this.toastr.error("To date should be grater than from date","Error");
      }
      else
        document.getElementById('trainingtodate').style.border = 'gray';
    }
  }
  blockTyping(event: KeyboardEvent) {
    // Prevent any manual keyboard input
    event.preventDefault();
  }
  checkAppraisalPeriod() {
    const fromDate = this.establishmentSectionForm.get('aprraisalfromdate')?.value;
    const toDate = this.establishmentSectionForm.get('aprraisaltodate')?.value;
  
    if (fromDate && toDate) {
      // Convert to Date objects
      const start = new Date(fromDate);
      const end = new Date(toDate);
  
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
      'establishmentHeader',
      'establishmentDuration',
      'Section1to6',
      'establishmentSection7', // special handling
      'establishmentSection8', // special handling
      'establishmentSection9', // special handling
      'establishmentSection10',
      'establishmentSection11'
    ];

    // Sections that should not be split
    const noSplitSections = [
      'establishmentSection7',
      'establishmentSection8',
      'establishmentSection9'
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

        if (sectionId === 'establishmentSection8' || sectionId === 'establishmentSection9') {
          const grid = section.querySelector('.k-grid');
          if (grid) (grid as HTMLElement).style.fontSize = '21px';
          // Optionally, set font size for all cells
          section.querySelectorAll('.k-grid td, .k-grid th, .k-grid .k-cell .k-grid-footer *').forEach(el => {
            (el as HTMLElement).style.fontSize = '21px';
          });

          section.querySelectorAll('.k-grid-footer *').forEach(el => {
            (el as HTMLElement).style.fontSize = '21px';
          });

        //  const gridFooterRow = section.querySelector('.k-grid-footer');
         // if (gridFooterRow) (gridFooterRow as HTMLElement).style.display = 'none';
        }
      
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
        if (sectionId === 'establishmentSection8' || sectionId === 'establishmentSection9') {
          const grid = section.querySelector('.k-grid');
          if (grid) (grid as HTMLElement).style.fontSize = '13px';
          // Optionally, set font size for all cells
          section.querySelectorAll('.k-grid td, .k-grid th, .k-grid .k-cell *').forEach(el => {
            (el as HTMLElement).style.fontSize = '13px';
          });

          section.querySelectorAll('.k-grid-footer *').forEach(el => {
            (el as HTMLElement).style.fontSize = '13px';
          });
         // const gridFooterRow = section.querySelector('.k-grid-footer');
         // if (gridFooterRow) (gridFooterRow as HTMLElement).style.display = 'block';
        }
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
      elementId: 'establishmentSectionForm',
      fileName: 'establishment-section.pdf',
      scale: 2,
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
  
  get selectedDepartment(): string {
    const id = this.establishmentSectionForm.get('agriculturedepartment')?.value;
    const dept = this.AgricultureDeptList.find(x => x.id === id);
    return dept ? dept.department : 'N/A';
  }

  getOnlyDate(date: Date): string {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0'); // months are 0-based
    const year = d.getFullYear();
  
    const formatted = `${year}-${month}-${day}`;
  
    return formatted;
  }

  noFutureDateValidator(control: AbstractControl) {
    const inputDate = new Date(control.value);
    const today = new Date();

    // Only validate if date is entered
    if (control.value && inputDate > today) {
      return { futureDate: true }; // invalid
    }
    return null; // valid
  }

  onValueChange(number:any){
    if(number == 1){
      if(this.officePricingAAForm.get('mahadbtpocratarget')?.value < this.officePricingAAForm.get('mahadbtpocraachieved')?.value){
        this.officePricingAAForm.get('mahadbtpocraachieved').markAsTouched();
      }
    }
    if(number == 2){
      if(this.officePricingAAForm.get('mahakrushitarget')?.value < this.officePricingAAForm.get('mahakrushiachieved')?.value){
        this.officePricingAAForm.get('mahakrushiachieved').markAsTouched();
      }
    }
    if(number == 3){
      if(this.officePricingAAForm.get('cropsaphortsaptarget')?.value < this.officePricingAAForm.get('cropsaphortsapachieved')?.value){
        this.officePricingAAForm.get('cropsaphortsapachieved').markAsTouched();
      }
    }
    if(number == 4){
      if(this.officePricingAAForm.get('fruitorchardtarget')?.value < this.officePricingAAForm.get('fruitorchardachieved')?.value){
        this.officePricingAAForm.get('fruitorchardachieved').markAsTouched();
      }
    }
    if(number == 5){
      if(this.officePricingAAForm.get('soilhealthtarget')?.value < this.officePricingAAForm.get('soilhealthachieved')?.value){
        this.officePricingAAForm.get('soilhealthachieved').markAsTouched();
      }
    }
  }

}
