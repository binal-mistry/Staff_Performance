import { Component, OnInit,ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LeaveDetail, TrainingDetail,ReportingOfficerDetail, ReviewingOfficerDetail } from '../staff-performance-dashboard';
import { GridComponent, CellClickEvent, CreateFormGroupArgs, NumericFilterCellComponent } from '@progress/kendo-angular-grid';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/core/services/login.service';
import { firstValueFrom } from 'rxjs';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-establishment-section',
  templateUrl: './establishment-section.component.html',
  styleUrls: ['./establishment-section.component.scss']
})
export class EstablishmentSectionComponent implements OnInit {
  @ViewChild(GridComponent) private grid1!: GridComponent;
  @ViewChild(GridComponent) private grid2!: GridComponent;
  @ViewChild(GridComponent) private grid3!: GridComponent;
  @ViewChild(GridComponent) private grid4!: GridComponent;
  
  public establishmentSectionForm: FormGroup = new FormGroup({});
  public establishmentLeaveForm: FormGroup = new FormGroup({});
  public establishmentTrainingForm: FormGroup = new FormGroup({});
  public reportingOfficerForm: FormGroup = new FormGroup({});
  public reviewingOfficerForm: FormGroup = new FormGroup({});

  ReportingOfficerData: any = [];
  ReviewingOfficerData: any = [];
  LeaveDataLst: any =[];
  InstituteDataLst: any =[];

  OfficerData: any;
  reportingOfficerName: any;

  isNewReportingOfficerDetail: boolean = false;
  isNewReviewingOfficerDetail: boolean = false;
  isNewReviewingOfficer : boolean = false;
  isNewReportingOfficer: boolean = false;
  isEditReportingOfficer: boolean = false;
  isUpdateReportingOfficer: boolean = false;
  
  constructor(private toastr: ToastrService,
    private loginService: LoginService,
    private staffPerformanceDashboardService : StaffPerformanceDashboardService) { }

  ngOnInit() {
    this.OfficerData = history.state.data;
    debugger
    this.buildEstablishmentSectionForm();
    this.buildLeaveForm();
    this.buildTrainingForm();
    //this.buildReportingOfficerForm();
    //this.buildReViewingOfficerForm();
    this.getReportingOfficerDetail();
    this.getLeaveType();
    this.getInstituteList();
  }
  buildEstablishmentSectionForm(){
    this.establishmentSectionForm = new FormGroup({
      aprraisalfromdate: new FormControl(null, Validators.required),
      aprraisaltodate: new FormControl(null, [Validators.required]),
      employeename: new FormControl(null, [Validators.required]),
      cadre: new FormControl(null, [Validators.required]),
      birthdate: new FormControl(null, [Validators.required]),
      responsiblepersonname: new FormControl(null, [Validators.required]),
      presentpost: new FormControl(null, [Validators.required]),
      appointmentdate: new FormControl(null, [Validators.required]),
      administrativeoffice: new FormControl(null),
      reportingofficername: new FormControl(null, [Validators.required]),
      reportingofficerdesignation: new FormControl(null, [Validators.required]),
      reportingofficerfromate: new FormControl(null,[Validators.required]),
      reportingofficerto: new FormControl(null, [Validators.required]),
      reviewingofficername: new FormControl(null),
      reviewingofficerdesignation: new FormControl(null),
      reviewingofficerfromate: new FormControl(null),
      reviewingofficerto: new FormControl(null),
      date: new FormControl(null, [Validators.required]),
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
    leaveremark: new FormControl(null, [Validators.required]),
    //otherreason: new FormControl(null, [Validators.required]),
    otherreasonfromdate: new FormControl(null),
    otherreasontodate: new FormControl(null),
    otherreasonleavetype: new FormControl(null),
    otherreasonremark: new FormControl(null)
  });
  }
  buildTrainingForm(){
    this.establishmentTrainingForm = new FormGroup({
      id: new FormControl(null),
      trainingfromdate :new FormControl(null, [Validators.required]),
      trainingtodate: new FormControl(null, [Validators.required]),
      traininginstitution: new FormControl(null, [Validators.required]),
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

  async getReportingOfficerDetail(){
    let obj= {
      role_id: this.loginService.currentUserValue().role_id || null,
      location_id: this.loginService.currentUserValue().work_location[0]?.work_location_id || null
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetReportingOfficerDetail(obj));
      
    if (result) {
      this.ReportingOfficerData = JSON.parse(result.Data);
      var reportingOfficerObj = this.ReportingOfficerData.find(x=> x.circle_name == this.OfficerData.circle_name);
      //this.gridData = process(this.OrderData, this.pageState);
      this.reportingOfficerName = reportingOfficerObj.first_name + " " + reportingOfficerObj.middle_name + " " + reportingOfficerObj.last_name;
      //console.log(this.OrderData);
      this.establishmentSectionForm.patchValue({
        reportingofficername: this.reportingOfficerName
      })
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

  LeaveData: any = [];

  public createNewLeaveDetail(): LeaveDetail {
    return new LeaveDetail();
  }
  isNewLeaveDetail: boolean = false;
  isEditLeave: boolean = false;
  isUpdateLeave: boolean = false;
  
  addNewLeaveDetail(){
    this.isNewLeaveDetail = true;
    this.establishmentLeaveForm.reset();
  }
  


  EditHandlerLeave(data){
    this.isUpdateLeave = true;
    this.establishmentLeaveForm.patchValue({
        id: data.id,
        leavefromdate: data.leavefromdate,
       // otherreasonfromdate: data.otherreasonfromdate,
        leavetodate: data.leavetodate,
      //  otherreasontodate: data.otherreasontodate,
        leavetype: data.leavetype,
       // otherreasonleavetype: data.otherreasonleavetype,
        leaveremark: data.leaveremark,
       // otherreasonremark: data.otherreasonremark
    })
  }

  saveLeaveData(data, grid3: GridComponent){
    debugger
    if (this.establishmentLeaveForm.valid) {
      if(this.establishmentLeaveForm.value.id == null){
      var LeaveObj = {
        id: this.LeaveData.length + 1,
        leavefromdate: this.establishmentLeaveForm.value.leavefromdate,
        otherreasonfromdate: this.establishmentLeaveForm.value.otherreasonfromdate,
        leavetodate: this.establishmentLeaveForm.value.leavetodate,
        otherreasontodate: this.establishmentLeaveForm.value.otherreasontodate,
        leavetype: this.establishmentLeaveForm.value.leavetype,
        otherreasonleavetype: this.establishmentLeaveForm.value.otherreasonleavetype,
        leaveremark: this.establishmentLeaveForm.value.leaveremark,
        otherreasonremark: this.establishmentLeaveForm.value.otherreasonremark,
        isactive: true
      }
      this.LeaveData.push(LeaveObj);
      this.isNewLeaveDetail = false;
      grid3.closeRow(undefined);
     // this.toastr.success("Trading Quantity Details Save successfully", 'Success');
      this.isEditLeave = true;
    }
    else{
      var actualData=this.LeaveData.findIndex(x=>x.id == this.establishmentLeaveForm.value.id);
      if(actualData != null){
        this.LeaveData[actualData].id = this.establishmentLeaveForm.value.id;
        this.LeaveData[actualData].leavefromdate =  this.establishmentLeaveForm.value.leavefromdate,
        this.LeaveData[actualData].otherreasonfromdate = this.establishmentLeaveForm.value.otherreasonfromdate,
        this.LeaveData[actualData].leavetodate =  this.establishmentLeaveForm.value.leavetodate,
        this.LeaveData[actualData].otherreasontodate =  this.establishmentLeaveForm.value.otherreasontodate,
        this.LeaveData[actualData].leavetype = this.establishmentLeaveForm.value.leavetype,
        this.LeaveData[actualData].otherreasonleavetype =  this.establishmentLeaveForm.value.otherreasonleavetype,
        this.LeaveData[actualData].leaveremark =  this.establishmentLeaveForm.value.leaveremark,    
        this.LeaveData[actualData].otherreasonremark =  this.establishmentLeaveForm.value.otherreasonremark          
       }
     this.LeaveData = this.LeaveData;
    }    
    }
  }
  OnDeleteLeaveData(data){
    var actualdata = this.LeaveData.find((x: any) => x.id === data.id);
    if (actualdata) {
      this.LeaveData = this.LeaveData.filter(x => x.id !== actualdata.id);
      this.toastr.success("Leave Detail Deleted successfully", 'Success');
    }
  }

  TrainingData: any = [];
  isNewTrainingDetail: boolean = false;
  isEdittraining: boolean = false;
  isUpdateTraining: boolean = false;
  public createNewTariningDetail(): TrainingDetail{
     return new TrainingDetail();
  }

  addNewTrainingDetail(){
    this.isNewTrainingDetail = true;
    this.establishmentLeaveForm.reset();
  }

  saveTrainingData(data, grid4: GridComponent){
    if (this.establishmentTrainingForm.valid) {
      if(this.establishmentTrainingForm.value.id == null){
      var TrainingObj = {
        id: this.TrainingData.length + 1,
        trainingfromdate: this.establishmentTrainingForm.value.trainingfromdate,
        trainingtodate: this.establishmentTrainingForm.value.trainingtodate,
        traininginstitution: this.establishmentTrainingForm.value.traininginstitution,
        trainingsubject: this.establishmentTrainingForm.value.trainingsubject,       
        isactive: true
      }
      this.TrainingData.push(TrainingObj);
      this.isNewTrainingDetail = false;
      grid4.closeRow(undefined);
     // this.toastr.success("Trading Quantity Details Save successfully", 'Success');
      this.isEdittraining = true;
    }
    else{
      var actualData=this.TrainingData.findIndex(x=>x.id == this.establishmentTrainingForm.value.id);
      if(actualData != null){
        this.TrainingData[actualData].id = this.establishmentTrainingForm.value.id;
        this.TrainingData[actualData].trainingfromdate =  this.establishmentTrainingForm.value.trainingfromdate,
        this.TrainingData[actualData].trainingtodate = this.establishmentTrainingForm.value.trainingtodate,
        this.TrainingData[actualData].traininginstitution =  this.establishmentTrainingForm.value.traininginstitution,
        this.TrainingData[actualData].trainingsubject =  this.establishmentTrainingForm.value.trainingsubject
       }
     this.TrainingData = this.TrainingData;
    }    
    }
  }
  EditHandlerTraining(data){
    this.isUpdateTraining = true;
    this.establishmentTrainingForm.patchValue({
        id: data.id,
        trainingfromdate: data.trainingfromdate,
        trainingtodate: data.trainingtodate,
        traininginstitution: data.traininginstitution,
        trainingsubject: data.trainingsubject    
    })
  }
  OnDeleteTrainingData(data){
    var actualdata = this.TrainingData.find((x: any) => x.id === data.id);
    if (actualdata) {
      this.TrainingData = this.TrainingData.filter(x => x.id !== actualdata.id);
      this.toastr.success("Training Detail Deleted successfully", 'Success');
    }
  }
  SubmitAndForwardDetail(){
   debugger
     console.log(this.establishmentSectionForm);
     console.log(this.establishmentTrainingForm);
     console.log(this.establishmentLeaveForm);
     console.log(this.reportingOfficerForm);
     console.log(this.reviewingOfficerForm);
  }
  SaveDraftDetail(){

  }
  onOfficerTabSelect(event: any) {
    
    //  on load crop details  
    

   // }
    //this.cropDetailsMapFlage = false;
  }
  onLeaveTabSelect(tab){
    debugger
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



}
