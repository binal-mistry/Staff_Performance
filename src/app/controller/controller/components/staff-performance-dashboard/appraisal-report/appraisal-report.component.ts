import { Component, OnInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { FromIdModel, RoleLocationModel } from 'src/app/core/models/UserModels';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom, of } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { TargetAndAchievedModel, TargetAndAchievedData, TargetAchievedDetails, TargetAndAchievedDataModel, TargetAchievedOtherDetails } from 'src/app/core/models/target-achieved-models';
import { TileLayoutResizeHandleDirective } from '@progress/kendo-angular-layout';
import { FormBuilder, FormGroup, Validators, FormControl, AbstractControl } from '@angular/forms';
import { StaffPerformanceDashboardComponent } from '../staff-performance-dashboard.component';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { Status, Roles, FormNames, Forms, OfficeLevel } from 'src/app/core/enums/enums';
import { first } from 'rxjs/operators';
import { PdfService } from '../../../../../core/services/pdf.service';
import { NgxSpinnerService } from 'ngx-spinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';


@Component({
  selector: 'app-appraisal-report',
  templateUrl: './appraisal-report.component.html',
  styleUrls: ['./appraisal-report.component.scss']
})
export class AppraisalReportComponent implements OnInit {
  public showReportingOfficerGrade = true;
  public showReviewingOfficerGrade = true;

  @Output() workDurationChange = new EventEmitter<any>();

  targetAndAchievedForm: FormGroup;

  ReportingInnovativeAvg: any = 0;
  ReviewingInnovativeAvg: any = 0;
  ReportingQualityAvg: any = 0;
  ReviewingQualityAvg: any = 0;
  TotalReportingGrade: number = 0;
  TotalReviewingGrade: number = 0;
  TotalReportingGrade_80: number = 0;
  TotalReviewingGrade_80: number = 0;
  Date: Date = new Date();
  Place: any = 0;
  Signature: any = 0;
  AgriAssistanceSupervisorDetail: any = [];
  ReportingOfficerData: any = [];
  ReviewingOfficerData: any = [];
  ReportingOfficerObj: any = {};
  ReviewingOfficerObj: any = {};
  FromDate:any;
  ToDate:any;

  selectedTasks: { [formGroupKey: string]: Set<number> } = {};
  selectedFormId: any;
  FormList: any;
  CRStatusDetails: any;
  OfficeId: number;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private loginService: LoginService,
    private spinner: NgxSpinnerService,
    private pdfService: PdfService,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService: StaffPerformanceDashboardService,
    private fb: FormBuilder) {
    this.RoleId = this.loginService.currentUserValue()?.role_id;
    this.OfficeId = this.loginService.currentUserValue()?.office_id;
    this.targetAndAchievedForm = this.fb.group({
      TaskDetailsData: this.fb.group({}),
      HorticultureData: this.fb.group({}),
      SoilConservationData: this.fb.group({}),
      SoulData: this.fb.group({}),
      AgriculturalData: this.fb.group({})
    });
  }

  roleName: any = "reporting officer"
  TargetAndAchievedDetails: TargetAndAchievedData;
  TaskList: any[];
  TaskDetailsTaskList: any[];
  HorticultureTaskList: any[];
  SoilConservationTaskList: any[];

  EmployeeData: any;
  EmployeeId: any = null;
  RoleId: any;
  WorkDurationId: number = null;
  workDurationLst: any;
  isLessthenNinetyDays: boolean = false;
  isSubmitAndForwardVisible: boolean = true; // Flag to control button visibility


  ddlApplicableOrNot = [
    { value: true, text: 'Yes' },
    { value: false, text: 'No' },
  ];

  ngOnInit() {
    this.InitializeComponent();
  }

  async getFormList(workDurationId?: any) {
    // Store previous selected form
    const prevSelectedFormId = this.selectedFormId;
    const params = {
      employeeId: this.loginService.currentUserValue()?.id,
      role_id: this.RoleId,
      workDurationId: workDurationId || this.WorkDurationId
    };
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetFormList(params));
    if (result) {
      this.FormList = JSON.parse(result.Data).filter((item: any) => item.isdisclose === true);
      // Restore previous selection if exists
      if (prevSelectedFormId) {
        const found = this.FormList.find((item: any) => item.id === prevSelectedFormId);
        if (found) {
          this.selectedFormId = prevSelectedFormId;
        } else if (this.FormList.length > 0) {
          this.selectedFormId = this.FormList[0].id;
        }
      } else if (this.FormList.length > 0) {
        this.selectedFormId = this.FormList[0].id;
      }
      this.setDiscloseFlags();
    }
  }

  setDiscloseFlags() {
    // Only manage hide/show for Assistant and Superwiser
    if (this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) {
      // let formList = (window as any).FormList || [];
      const form4 = this.FormList.find((f: any) => f.id === 4);
      const form5 = this.FormList.find((f: any) => f.id === 5);
      this.showReportingOfficerGrade = !!(form4 && form4.isdisclose);
      this.showReviewingOfficerGrade = !!(form5 && form5.isdisclose);
    } else {
      this.showReportingOfficerGrade = true;
      this.showReviewingOfficerGrade = true;
    }
  }

  async InitializeComponent() {
    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      }
    });

    if (this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) {
      this.EmployeeId = this.loginService.currentUserValue()?.id;
    }
    // else{
    //   this.EmployeeId = this.EmployeeData?.id;
    // }

    this.selectedTasks = {
      TaskDetailsData: new Set(),
      HorticultureData: new Set(),
      SoilConservationData: new Set(),
    };
    await this.GetWorkDurationDetail();
    await this.getTaskList();
    await this.GetAgriAssistanceSupervisorDetail();
    await this.getReportingOfficerDetail();
    await this.getReviewingOfficerDetail();
    await this.GetTargetAndAchievedDetails();
    await this.getFormList(this.WorkDurationId);
    this.setDiscloseFlags();

  }

  async GetWorkDurationDetail() {
    let obj = {
      employeeid: this.EmployeeId,
      formid: this.getFormIdforWorkDuration(),
      // formid: Forms.SelfAppraisalForm, // 3 for considering परिशिष्ट-ब status
      roleid: this.RoleId,
      officeId: this.OfficeId
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.getWorkDurationDetail(obj));
    if (result) {
      this.workDurationLst = JSON.parse(result.Data);
    }
  }

  getFormIdforWorkDuration(){
    if(this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser){
      return Forms.SelfAppraisalForm;
    }else if(this.RoleId == Roles.CAO){
      return Forms.ReportingForm;
    }else if(this.RoleId == Roles.TAO){
      return Forms.ReviewingForm
    }else if(this.RoleId == Roles.Establishment && this.OfficeId == OfficeLevel.EstablishmentTaluka) {
      return Forms.EstablishmentForm;
    }
  }

  getEstablishmentId(id: number): number | null {
    const item = this.workDurationLst.find(work => work.id === id);
    return item ? item.createdby : null;
  }

  getRevertToUserId(): number | null {
    if(this.RoleId == Roles.CAO){
      return this.EmployeeId || null;
    }else if(this.RoleId == Roles.TAO){
      return this.ReportingOfficerObj.id || null;
    }else if(this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser){
      return this.getEstablishmentId(this.WorkDurationId);
    }else{
      return null;
    }
  }

  getRevertToRoleId(): number | null {
    if(this.RoleId == Roles.CAO){
      return this.AgriAssistanceSupervisorDetail?.role_id || null;
    }else if(this.RoleId == Roles.TAO){
      return this.ReportingOfficerObj?.role_id || Roles.CAO;
    }else if(this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser){
      return Roles.Establishment;
    }else{
      return null;
    }
  }

  getOfficeLevelId(): number | null {
    if(this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser){
      return OfficeLevel.EstablishmentTaluka;
    }else{
      return null;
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
      this.ReviewingOfficerObj = this.ReviewingOfficerData[0];
    }
    
  }

  async getFormIdforCRStatus(): Promise<FromIdModel> {
    if (this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) {
      return {
        prevformid: Forms.EstablishmentForm,
        currentformid: Forms.SelfAppraisalForm,
        nextformid: Forms.ReportingForm
      };
    }else if(this.RoleId == Roles.CAO){
      return {
        prevformid: Forms.SelfAppraisalForm,
        currentformid: Forms.ReportingForm,
        nextformid: Forms.ReviewingForm
      };
    }else if(this.RoleId == Roles.TAO){
      return {
        prevformid: Forms.ReportingForm,
        currentformid: Forms.ReviewingForm,
        nextformid: null
      };
    }
  }

  async GetCRStatusDetails() {

    let formIds =  await this.getFormIdforCRStatus();

    let obj = {
      employeeid: this.EmployeeId,
      workdurationid: this.WorkDurationId,
      formid: formIds.currentformid,
      prevformid: formIds.prevformid,
      nextformid: formIds.nextformid,
      roleid: this.RoleId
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

  initializeFormGroups(): void {
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData;

    // Create dynamic controls for existing data
    Object.keys(dataModel).forEach((key) => {
      if (key !== 'TargetAchievedOtherDetails') { // Skip the new property
        const formGroup = this.targetAndAchievedForm.get(key) as FormGroup;

        dataModel[key].forEach((item: any) => {

          const targetAchievedValidators = []
          const reportingValidators = []
          const reviewingValidators = []
          const validators = [];

          if ((this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) && item.SectionId == 1) {
            targetAchievedValidators.push(Validators.required)
            targetAchievedValidators.push(Validators.max(item.Target))
          }

          if (this.RoleId == Roles.CAO) {
            reportingValidators.push(Validators.required)
          }

          if (this.RoleId == Roles.TAO) {
            reviewingValidators.push(Validators.required)
          }

          if (item.SectionId === 1 || item.SectionId === 3 || item.SectionId === 4) {
            validators.push(Validators.max(item.Marks)); // Set max based on item.Marks
            reportingValidators.push(Validators.max(item.Marks))
            reviewingValidators.push(Validators.max(item.Marks))
          }

          const decimalValidator = (control: FormControl) => {
            if (control.value === null || control.value === '') return null;
            return /^\d+(\.\d{1,2})?$/.test(control.value) ? null : { invalidDecimal: true };
          };

          formGroup.addControl(`${item.MasterId}_TaskId`, this.fb.control(item.TaskId));
          formGroup.addControl(`${item.MasterId}_ApplicableOrNot`, this.fb.control(item.ApplicableOrNot));


          const targetControl = this.fb.control(item.Target, [...targetAchievedValidators, decimalValidator]);
          const achievedControl = this.fb.control(item.Achieved, [...targetAchievedValidators, decimalValidator]);

          targetControl.valueChanges.subscribe((newTargetValue) => {
            if (this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) {
              achievedControl.setValidators([
                ...targetAchievedValidators,
                decimalValidator,
                this.achievedLessThanTargetValidator(newTargetValue),
              ]);
              achievedControl.updateValueAndValidity(); // Refresh validation
            }
          });

          // formGroup.addControl(`${item.MasterId}_Target`, this.fb.control(item.Target,  [...targetAchievedValidators,decimalValidator]));
          // formGroup.addControl(`${item.MasterId}_Achieved`, this.fb.control(item.Achieved,  [...targetAchievedValidators,decimalValidator]));
          formGroup.addControl(`${item.MasterId}_Target`, targetControl);
          formGroup.addControl(`${item.MasterId}_Achieved`, achievedControl);
          formGroup.addControl(`${item.MasterId}_ReportingOfficerGrade`, this.fb.control(item.ReportingOfficerGrade, [...reportingValidators, decimalValidator]));
          formGroup.addControl(`${item.MasterId}_ReviewingOfficerGrade`, this.fb.control(item.ReviewingOfficerGrade, [...reviewingValidators, decimalValidator]));
        });
      }
      if (key == 'TargetAchievedOtherDetails') {
        this.ReportingInnovativeAvg = dataModel[key][0]?.ReportingInnovativeAvg;
        this.ReviewingInnovativeAvg = dataModel[key][0]?.ReviewingInnovativeAvg;
        this.ReportingQualityAvg = dataModel[key][0]?.ReportingQualityAvg;
        this.ReviewingQualityAvg = dataModel[key][0]?.ReviewingQualityAvg;
        this.TotalReportingGrade = dataModel[key][0]?.TotalReportingGrade;
        this.TotalReviewingGrade = dataModel[key][0]?.TotalReviewingGrade;
        this.TotalReportingGrade_80 = dataModel[key][0]?.TotalReportingGrade_80;
        this.TotalReviewingGrade_80 = dataModel[key][0]?.TotalReviewingGrade_80;
        this.Date = dataModel[key][0]?.Date ? new Date(dataModel[key][0]?.Date) : new Date();
        this.Place = dataModel[key][0]?.Place;
        this.Signature = dataModel[key][0]?.Signature
      }
    });

    this.bindDataToFormGroups();

  }

  achievedLessThanTargetValidator(targetValue: any) {
    return (control: AbstractControl) => {
      if (control.value === null || control.value === '' || targetValue === null || targetValue === '') return null;
      return parseFloat(control.value) > parseFloat(targetValue) ? { achievedExceedsTarget: true } : null;
    };
  }

  bindDataToFormGroups(): void {
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData;

    Object.keys(dataModel).forEach((key) => {
      if (key !== 'TargetAchievedOtherDetails') { // Skip the other details section
        const formGroup = this.targetAndAchievedForm.get(key) as FormGroup;

        if (!formGroup) return; // Skip if formGroup is undefined

        dataModel[key].forEach((item: TargetAchievedDetails) => {
          if (formGroup.contains(`${item.MasterId}_TaskId`)) {
            formGroup.get(`${item.MasterId}_TaskId`)?.setValue(item.TaskId);
          }
          if (formGroup.contains(`${item.MasterId}_ApplicableOrNot`)) {
            formGroup.get(`${item.MasterId}_ApplicableOrNot`)?.setValue(item.ApplicableOrNot);
          }
          if (formGroup.contains(`${item.MasterId}_Target`)) {
            formGroup.get(`${item.MasterId}_Target`)?.setValue(item.Target);
          }
          if (formGroup.contains(`${item.MasterId}_Achieved`)) {
            formGroup.get(`${item.MasterId}_Achieved`)?.setValue(item.Achieved);
          }
          if (formGroup.contains(`${item.MasterId}_ReportingOfficerGrade`)) {
            formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.setValue(item.ReportingOfficerGrade);
          }
          if (formGroup.contains(`${item.MasterId}_ReviewingOfficerGrade`)) {
            formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.setValue(item.ReviewingOfficerGrade);
          }
        });
      }

      // Handle TargetAchievedOtherDetails separately
      if (key === 'TargetAchievedOtherDetails' && dataModel[key]) {
        const details = dataModel[key] as TargetAchievedOtherDetails;
        this.ReportingInnovativeAvg = details[0]?.ReportingInnovativeAvg;
        this.ReviewingInnovativeAvg = details[0]?.ReviewingInnovativeAvg;
        this.ReportingQualityAvg = details[0]?.ReportingQualityAvg;
        this.ReviewingQualityAvg = details[0]?.ReviewingQualityAvg;
        this.TotalReportingGrade = details[0]?.TotalReportingGrade;
        this.TotalReviewingGrade = details[0]?.TotalReviewingGrade;
        this.TotalReportingGrade_80 = details[0]?.TotalReportingGrade_80;
        this.TotalReviewingGrade_80 = details[0]?.TotalReviewingGrade_80;
        this.Date = details[0]?.Date ? new Date(details[0]?.Date) : new Date();
        this.Place = details[0]?.Place;
        this.Signature = details[0]?.Signature;
      }
    });

    this.subscribeToGradeChanges();
  }


  getFormGroup(groupName: string): FormGroup {
    return (this.targetAndAchievedForm.get(groupName) as FormGroup)
  }

  getFormControl(groupName: string, controlName: string) {
    return (this.targetAndAchievedForm.get(groupName) as FormGroup).get(controlName);
  }

  getTaskId(formGroupKey: string, masterId: number): number | null {
    const formGroup = this.targetAndAchievedForm.get(formGroupKey) as FormGroup;
    return formGroup.get(`${masterId}_TaskId`)?.value || null;
  }

  getFilteredTaskList(formGroupKey: string, masterId: number): any[] {
    const selectedSet = this.selectedTasks[formGroupKey];
    const taskList = formGroupKey === 'TaskDetailsData'
      ? this.TaskDetailsTaskList
      : formGroupKey === 'HorticultureData'
        ? this.HorticultureTaskList
        : this.SoilConservationTaskList;

    return taskList.filter((task) => !selectedSet.has(task.id) || task.id === this.getTaskId(formGroupKey, masterId));
  }

  onTaskSelectionChange(formGroupKey: string, masterId: number, selectedTaskId: number): void {
    const formGroup = this.targetAndAchievedForm.get(formGroupKey) as FormGroup;
    const control = formGroup.get(`${masterId}_TaskId`);

    // Check if the selected task ID is already in the selected set
    //  if (this.selectedTasks[formGroupKey].has(selectedTaskId)) {
    //   // Reset the control value to null
    //   control?.setValue(null);
    //   return;
    // }

    // Remove old selection from the set
    const previousTaskId = this.getTaskId(formGroupKey, masterId);
    if (previousTaskId) {
      this.selectedTasks[formGroupKey].delete(previousTaskId);
    }

    // Add new selection to the set
    if (selectedTaskId) {
      this.selectedTasks[formGroupKey].add(selectedTaskId);
    }
    this.usedValues.push(selectedTaskId);
  }

  async getTaskList() {
    let obj = {
      chk: 3
    }
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetDropDownData(obj));
    if (result) {
      this.TaskList = JSON.parse(result.Data);
      this.TaskDetailsTaskList = this.TaskList.filter(x => x.typeid == 1);
      this.HorticultureTaskList = this.TaskList.filter(x => x.typeid == 2);
      this.SoilConservationTaskList = this.TaskList.filter(x => x.typeid == 3);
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

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetTargetAndAchievedDetails(obj));

    if (result) {
      this.TargetAndAchievedDetails = JSON.parse(result.Data);
      this.initializeFormGroups();


      // Populate with default "Yes" values for rows
      this.TargetAndAchievedDetails?.TargetAchievedData?.TaskDetailsData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('TaskDetailsData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          this.applicableSelections['TaskDetailsData_' + item.MasterId] = true; // Default to "Yes"
        } else if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId != null) {
          this.applicableSelections['TaskDetailsData_' + item.MasterId] = false; // Set "No"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.HorticultureData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('HorticultureData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          this.applicableSelections['HorticultureData_' + item.MasterId] = true; // Default to "Yes"
        } else if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId != null) {
          this.applicableSelections['HorticultureData_' + item.MasterId] = false; // Set "No"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.SoilConservationData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('SoilConservationData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          this.applicableSelections['SoilConservationData_' + item.MasterId] = true; // Default to "Yes"
        } else if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId != null) {
          this.applicableSelections['SoilConservationData_' + item.MasterId] = false; // Set "No"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.SoulData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('SoulData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          this.applicableSelections['SoulData_' + item.MasterId] = true; // Default to "Yes"
        } else if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId != null) {
          this.applicableSelections['SoulData_' + item.MasterId] = false; // Set "No"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.AgriculturalData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('AgriculturalData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          this.applicableSelections['AgriculturalData_' + item.MasterId] = true; // Default to "Yes"
        } else if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId != null) {
          this.applicableSelections['AgriculturalData_' + item.MasterId] = false; // Set "No"
        }
      });
      this.calculateAverageAndTotal()
    }

    const selectedWorkDuration = this.workDurationLst.find((x: any) => x.id === this.WorkDurationId);
    if (selectedWorkDuration) {
      const statusId = selectedWorkDuration.statusid;
      if(statusId === null || statusId === Status.Revert){
        this.isSubmitAndForwardVisible = true;
      }
      else{
        this.isSubmitAndForwardVisible = false;
        this.targetAndAchievedForm.get('TaskDetailsData')?.disable();
        this.targetAndAchievedForm.get('HorticultureData')?.disable();
        this.targetAndAchievedForm.get('SoilConservationData')?.disable();
        this.targetAndAchievedForm.get('SoulData')?.disable();
        this.targetAndAchievedForm.get('AgriculturalData')?.disable();
      }
    } else {
      this.isSubmitAndForwardVisible = false; // Hide button if no valid work duration is selected
      this.targetAndAchievedForm.get('TaskDetailsData')?.disable();
      this.targetAndAchievedForm.get('HorticultureData')?.disable();
      this.targetAndAchievedForm.get('SoilConservationData')?.disable();
      this.targetAndAchievedForm.get('SoulData')?.disable();
      this.targetAndAchievedForm.get('AgriculturalData')?.disable();
    }
    this.checkAppraisalPeriod();
  }

  disableScroll(event: WheelEvent): void {
    event.preventDefault(); // Prevent scroll behavior
  }

  getTaskDetailsTotalMarks(data: TargetAchievedDetails[]) {
    let total = data.filter(item => item.SectionId === 1)
      .reduce((sum, item) => sum + (item.Marks || 0), 0);
    return total;
  }

  // State management maps
  applicableSelections: { [key: string]: boolean | null } = {};
  taskSelections: { [key: string]: number | null } = {};

  // Determines whether to show the TaskList dropdown for a specific masterid.
  shouldShowTaskList(tableAndMasterid: string): boolean {
    return this.applicableSelections[tableAndMasterid] === false;
  }

  onApplicableChange(tableAndMasterid: string, value: boolean | null, formGroup: any, formControlName: any): void {

    this.applicableSelections[tableAndMasterid] = value;
    if (value === true) {
      this.getFormGroup(formGroup).get(formControlName).setValue(null, { emitEvent: false });
      // Reset TaskList selection if switching back to description
      this.taskSelections[tableAndMasterid] = null;
    }

    const nameParts = tableAndMasterid.split('_');
    const masterid = parseInt(nameParts[1], 10);

    const taskListControl = this.getFormGroup(formGroup).get(`${masterid}_TaskId`);
    if (!value) {
      taskListControl?.setValidators([Validators.required]);
    } else {
      taskListControl?.clearValidators();
    }
    taskListControl?.updateValueAndValidity();
  }

  setRoleBasedControlState(formGroup: FormGroup, item: any): void {
    const taskControl = formGroup.get(`${item.MasterId}_TaskId`);
    const applicableControl = formGroup.get(`${item.MasterId}_ApplicableOrNot`);
    const targetControl = formGroup.get(`${item.MasterId}_Target`);
    const achievedControl = formGroup.get(`${item.MasterId}_Achieved`);
    const reportingControl = formGroup.get(`${item.MasterId}_ReportingOfficerGrade`);
    const reviewingControl = formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`);

    // Set values before disabling controls
    taskControl?.setValue(item.TaskId, { emitEvent: false });
    applicableControl?.setValue(item.ApplicableOrNot, { emitEvent: false });
    targetControl?.setValue(item.Target, { emitEvent: false });
    achievedControl?.setValue(item.Achieved, { emitEvent: false });
    reportingControl?.setValue(item.ReportingOfficerGrade, { emitEvent: false });
    reviewingControl?.setValue(item.ReviewingOfficerGrade, { emitEvent: false });

    // Disable/enable controls based on RoleId
    if (this.RoleId === Roles.Assistant || this.RoleId === Roles.Superwiser) {
      // Enable only specific controls for RoleId 1 and 2
      taskControl?.enable({ emitEvent: false });
      applicableControl?.enable({ emitEvent: false });
      targetControl?.enable({ emitEvent: false });
      achievedControl?.enable({ emitEvent: false });

      // Disable Reporting and Reviewing controls
      reportingControl?.disable({ emitEvent: false });
      reviewingControl?.disable({ emitEvent: false });
    } else if (this.RoleId === Roles.CAO) {
      // Enable only ReportingOfficerGrade for RoleId 3
      reportingControl?.enable({ emitEvent: false });

      // Disable other controls
      taskControl?.disable({ emitEvent: false });
      applicableControl?.disable({ emitEvent: false });
      targetControl?.disable({ emitEvent: false });
      achievedControl?.disable({ emitEvent: false });
      reviewingControl?.disable({ emitEvent: false });
    } else if (this.RoleId === Roles.TAO) {
      // Enable only ReviewingOfficerGrade for RoleId 4
      reviewingControl?.enable({ emitEvent: false });

      // Disable other controls
      taskControl?.disable({ emitEvent: false });
      applicableControl?.disable({ emitEvent: false });
      targetControl?.disable({ emitEvent: false });
      achievedControl?.disable({ emitEvent: false });
      reportingControl?.disable({ emitEvent: false });
    }
  }

  subscribeToGradeChanges(): void {
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData;

    Object.keys(dataModel).forEach((key) => {
      if (key !== 'TargetAchievedOtherDetails') {
        const formGroup = this.targetAndAchievedForm.get(key) as FormGroup;

        // Subscribe to changes for each control with SectionId = 1
        dataModel[key].forEach((item: any) => {
          // Call the role-based control state method
          this.setRoleBasedControlState(formGroup, item);

          if (item.SectionId === 1) {
            // Subscribe to ReportingOfficerGrade changes
            const reportingControl = formGroup.get(`${item.MasterId}_ReportingOfficerGrade`);
            reportingControl?.valueChanges.subscribe(() => {
              this.updateGradeSumsForKey(key);
            });

            // Subscribe to ReviewingOfficerGrade changes
            const reviewingControl = formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`);
            reviewingControl?.valueChanges.subscribe(() => {
              this.updateGradeSumsForKey(key);
            });
          }

          if (item.SectionId === 2) {

            // Subscribe to ReportingOfficer Total changes
            const reportingControl = formGroup.get(`${item.MasterId}_ReportingOfficerGrade`);
            reportingControl?.valueChanges.subscribe(() => {
              this.calculateAverageAndTotal();
            });

            // Subscribe to ReviewingOfficer Total changes
            const reviewingControl = formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`);
            reviewingControl?.valueChanges.subscribe(() => {
              this.calculateAverageAndTotal();
            });

            // Disable Total Section 
            formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.disable();
            formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.disable();
          }

          if (item.SectionId === 3) {
            // Subscribe to ReportingOfficer Innovative Grade changes
            const reportingControl = formGroup.get(`${item.MasterId}_ReportingOfficerGrade`);
            reportingControl?.valueChanges.subscribe(() => {
              this.calculateAverageAndTotal();
            });

            // Subscribe to ReviewingOfficer Innovative Grade changes
            const reviewingControl = formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`);
            reviewingControl?.valueChanges.subscribe(() => {
              this.calculateAverageAndTotal();
            });
          }

          if (item.SectionId === 4) {
            // Subscribe to ReportingOfficer Quality Grade changes
            const reportingControl = formGroup.get(`${item.MasterId}_ReportingOfficerGrade`);
            reportingControl?.valueChanges.subscribe(() => {
              this.calculateAverageAndTotal();
            });

            // Subscribe to ReviewingOfficer Quality Grade changes
            const reviewingControl = formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`);
            reviewingControl?.valueChanges.subscribe(() => {
              this.calculateAverageAndTotal();
            });
          }

        });
      }
    });
  }

  updateGradeSumsForKey(key: string): void {
    const formGroup = this.targetAndAchievedForm.get(key) as FormGroup;
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData[key];

    // Calculate sums for ReportingOfficerGrade and ReviewingOfficerGrade
    const reportingOfficerSum = dataModel
      .filter((item: any) => item.SectionId === 1)
      .reduce((sum, item) => sum + (Number(formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.value) || 0), 0);

    const reviewingOfficerSum = dataModel
      .filter((item: any) => item.SectionId === 1)
      .reduce((sum, item) => sum + (Number(formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.value) || 0), 0);

    // Update the controls for SectionId = 2
    dataModel.forEach((item: any) => {
      if (item.SectionId === 2) {
        formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.setValue(reportingOfficerSum, { emitEvent: false });
        formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.setValue(reviewingOfficerSum, { emitEvent: false });

        formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.disable();
        formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.disable();
      }
    });

  }


  calculateAverageAndTotal(): void {
    const formNames = [
      'TaskDetailsData',
      'HorticultureData',
      'SoilConservationData',
      'SoulData',
      'AgriculturalData'
    ];

    let totalReportingOfficerInnovativeGrade = 0;
    let totalReviewingOfficerInnovativeGrade = 0;

    let totalReportingOfficerQualityGrade = 0;
    let totalReviewingOfficerQualityGrade = 0;

    let totalReportingOfficerTotal = 0;
    let totalReviewingOfficerTotal = 0;


    let countInnovative = 0;
    let countQuality = 0;

    // Loop through each form and calculate the total for SectionId = 3
    formNames.forEach((formName) => {
      const formGroup = this.targetAndAchievedForm.get(formName) as FormGroup;
      const dataModel = this.TargetAndAchievedDetails.TargetAchievedData[formName];

      // Filter items with SectionId = 2
      const section2Items = dataModel.filter((item: any) => item.SectionId === 2);

      section2Items.forEach((item: any) => {
        const reportingGrade = Number(formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.value) || 0;
        const reviewingGrade = Number(formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.value) || 0;

        totalReportingOfficerTotal += reportingGrade;
        totalReviewingOfficerTotal += reviewingGrade;
      });


      // Filter items with SectionId = 3
      const section3Items = dataModel.filter((item: any) => item.SectionId === 3);

      section3Items.forEach((item: any) => {
        const reportingGrade = Number(formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.value) || 0;
        const reviewingGrade = Number(formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.value) || 0;

        totalReportingOfficerInnovativeGrade += reportingGrade;
        totalReviewingOfficerInnovativeGrade += reviewingGrade;
        countInnovative++;
      });

      // Filter items with SectionId = 4
      const section4Items = dataModel.filter((item: any) => item.SectionId === 4);

      section4Items.forEach((item: any) => {
        const reportingGrade = Number(formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.value) || 0;
        const reviewingGrade = Number(formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.value) || 0;

        totalReportingOfficerQualityGrade += reportingGrade;
        totalReviewingOfficerQualityGrade += reviewingGrade;
        countQuality++;
      });


    });

    // Calculate averages
    const reportingOfficerInnovativeAvg = countInnovative > 0 ? totalReportingOfficerInnovativeGrade / countInnovative : 0;
    const reviewingOfficerInnovativeAvg = countInnovative > 0 ? totalReviewingOfficerInnovativeGrade / countInnovative : 0;

    // this.ReportingInnovativeAvg = reportingOfficerInnovativeAvg
    // this.ReviewingInnovativeAvg = reviewingOfficerInnovativeAvg;
    this.ReportingInnovativeAvg = parseFloat(reportingOfficerInnovativeAvg.toFixed(2));
    this.ReviewingInnovativeAvg = parseFloat(reviewingOfficerInnovativeAvg.toFixed(2));



    const reportingOfficerQualityAvg = countQuality > 0 ? totalReportingOfficerQualityGrade / countQuality : 0;
    const reviewingOfficerQualityAvg = countQuality > 0 ? totalReviewingOfficerQualityGrade / countQuality : 0;

    // this.ReportingQualityAvg = reportingOfficerQualityAvg;
    // this.ReviewingQualityAvg = reviewingOfficerQualityAvg;
    this.ReportingQualityAvg = parseFloat(reportingOfficerQualityAvg.toFixed(2));
    this.ReviewingQualityAvg = parseFloat(reviewingOfficerQualityAvg.toFixed(2));

    this.TotalReportingGrade = parseFloat(parseFloat((totalReportingOfficerTotal + this.ReportingInnovativeAvg + this.ReportingQualityAvg)).toFixed(2));
    this.TotalReviewingGrade = parseFloat(parseFloat((totalReviewingOfficerTotal + this.ReviewingInnovativeAvg + this.ReviewingQualityAvg)).toFixed(2));
  
    this.TotalReportingGrade_80 = parseFloat((totalReportingOfficerTotal).toFixed(2));
    this.TotalReviewingGrade_80 = parseFloat((totalReviewingOfficerTotal).toFixed(2));

  }

  getTargetAndAchievedData(): TargetAndAchievedDataModel | null {
    if (!this.targetAndAchievedForm.valid) {
      this.targetAndAchievedForm.markAllAsTouched();
      // return null; // Return null if any form control is invalid
    }

    const isPendingForm = this.workDurationLst.some(x=>x.id == this.WorkDurationId 
                                                    && x.statusid == null 
                                                    && (x.statusid != Status.Forward 
                                                        || x.statusid != Status.Revert 
                                                        || x.statusid != Status.Submitted)
                                                    );

    if(this.RoleId == Roles.TAO && isPendingForm){
      this.copyReportingValueToReviewing();
    }

    const dataModel: TargetAndAchievedDataModel = {
      TaskDetailsData: this.collectFormData('TaskDetailsData'),
      HorticultureData: this.collectFormData('HorticultureData'),
      SoilConservationData: this.collectFormData('SoilConservationData'),
      SoulData: this.collectFormData('SoulData'),
      AgriculturalData: this.collectFormData('AgriculturalData'),
      AgriculturalMechanizationData :[],
      TargetAchievedOtherDetails: this.collectTargetAchievedOtherDetails()
    };

    return dataModel;
  }

  private collectFormData(formGroupKey: string): TargetAchievedDetails[] {
    const formGroup = this.targetAndAchievedForm.get(formGroupKey) as FormGroup;
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData[formGroupKey];

    return dataModel.map((item: TargetAchievedDetails) => ({
      MasterId: item.MasterId,
      TaskId: formGroup.get(`${item.MasterId}_TaskId`)?.value || null,
      ApplicableOrNot: formGroup.get(`${item.MasterId}_ApplicableOrNot`)?.value,
      Target: parseFloat(formGroup.get(`${item.MasterId}_Target`)?.value) || null,
      Achieved: parseFloat(formGroup.get(`${item.MasterId}_Achieved`)?.value) || null,
      ReportingOfficerGrade: parseFloat(formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.value) || null,
      ReviewingOfficerGrade: parseFloat(formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.value) || null
    }));
  }

  copyReportingValueToReviewing(): void {

    Object.keys(this.targetAndAchievedForm.controls).forEach((formGroupKey) => {
      const formGroup = this.targetAndAchievedForm.get(formGroupKey) as FormGroup;
  
      if (formGroup) {
        Object.keys(formGroup.controls).forEach((controlKey) => {
          if (controlKey.endsWith('_ReportingOfficerGrade')) {
            const masterId = controlKey.split('_')[0];
            const reportingValue = formGroup.get(controlKey)?.value;
            const reviewingKey = `${masterId}_ReviewingOfficerGrade`; 
  
            const control = formGroup.get(reviewingKey);

            if (control?.disabled) {
              control.enable({ emitEvent: false }); 
            }

            control?.setValue(reportingValue, { emitEvent: false });
          
            if (control?.disabled) {
              control.disable({ emitEvent: false });
            }

          }
        });
      }
    });
  }
  
  private collectTargetAchievedOtherDetails(): TargetAchievedOtherDetails {
    const targetAchievedOtherDetails: TargetAchievedOtherDetails = {
      ReportingInnovativeAvg: this.ReportingInnovativeAvg,
      ReviewingInnovativeAvg: this.ReviewingInnovativeAvg,
      ReportingQualityAvg: this.ReportingQualityAvg,
      ReviewingQualityAvg: this.ReviewingQualityAvg,
      TotalReportingGrade: this.TotalReportingGrade,
      TotalReviewingGrade: this.TotalReviewingGrade,
      TotalReportingGrade_80: this.TotalReportingGrade_80,
      TotalReviewingGrade_80: this.TotalReviewingGrade_80,
      Date: this.Date.toISOString(),
      Place: this.Place,
      Signature: this.Signature
    }
    return targetAchievedOtherDetails;
  }

  async onSaveAndDraft() {

    if (this.WorkDurationId == null) {
      this.toastr.error("Please Select Work Duration");
      return;
    }

    if (!this.Date) {
      this.toastr.error("Please select a Date.");
    }
    if (!this.Place) {
      this.toastr.error("Please enter the Place.");
    }
    if (!this.Signature) {
      this.toastr.error("Please enter your Signature.");
    }

    if (this.targetAndAchievedForm.invalid || (!this.Date || !this.Place || !this.Signature)) {
      this.targetAndAchievedForm.markAllAsTouched();

      const errorMessages = this.getFormValidationErrors();
      errorMessages.forEach((error) => {
        // this.toastr.error(`Enter valid data in ${error.formName} - Row No.${error.rowNo} ${error.controlName}`);
        this.toastr.error(`Invalid data in Table: ${error.formName} | Row: ${error.rowNo} | Column: ${error.controlName}`);
      });
  
      return;
    }

    const targetAndAchievedData = this.getTargetAndAchievedData()
    var obj = {
      check: 2,
      workdurationid: this.WorkDurationId,
      employeeid: this.EmployeeId,
      userid: this.loginService.currentUserValue()?.id,
      TaskDetailsData: targetAndAchievedData.TaskDetailsData,
      HorticultureData: targetAndAchievedData.HorticultureData,
      SoilConservationData: targetAndAchievedData.SoilConservationData,
      SoulData: targetAndAchievedData.SoulData,
      AgriculturalData: targetAndAchievedData.AgriculturalData,
      TargetAchievedOtherDetails: targetAndAchievedData.TargetAchievedOtherDetails,
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveTargetAndAchievedDetails(obj));
    if (result) {
      this.toastr.success("Details saved successfully");
      this.WorkDurationId = null;
      if(this.isSubmit){
        var tabVal = null;
        if (this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) {
          tabVal = Forms.SelfAppraisalForm;
        }
        else if (this.RoleId == Roles.CAO) {
          tabVal = Forms.ReportingForm;
        }
        else if (this.RoleId == Roles.TAO) {
          tabVal = Forms.ReviewingForm;
        }
        this.changeActiveTab.emit(tabVal);
      }
      this.isSubmit=false;
      this.targetAndAchievedForm.reset();
      this.GetWorkDurationDetail();
      this.GetTargetAndAchievedDetails()
    }
  }

  getFormIdforRevert(){
    if(this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser){
      return Forms.EstablishmentForm;
    }else if(this.RoleId == Roles.CAO){
      return Forms.SelfAppraisalForm;
    }else if(this.RoleId == Roles.TAO){
      return Forms.ReportingForm
    }
  }
  async Revert() {
    const obj = {
      employeeid: this.EmployeeId,
      formid: this.getFormIdforRevert(),
      workdurationid: this.WorkDurationId,
      statusid: Status.Revert,
      assignedby: this.loginService.currentUserValue()?.id,
      assigneduserid: this.getRevertToUserId(),
      assignedbyroleid: this.loginService.currentUserValue()?.role_id,
      assignedtoroleid: this.getRevertToRoleId(),
      assignedbyofficelevel: null, // N/A for revert
      assignedtoofficelevel: this.getOfficeLevelId(),
      // assigneduserid: this.getEstablishmentId(this.WorkDurationId),
      userid: this.loginService.currentUserValue()?.id
    }

    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.SaveForwardFormDetail(obj));
    if (result) {
      this.GetWorkDurationDetail();
      await this.GetCRStatusDetails();
      this.toastr.success("Details Reverted successfully");
      // this.router.navigate(['/order-detail']);
      this.router.navigate([`/controller/order-detail`]);

    }
  }

  @Output() changeActiveTab = new EventEmitter<any>();
  @Input() activeFormId!: number;
  isSubmit:boolean=false;
  // Submit(newTabValue: any): void {

  // }

  async SubmitAndForwardDetail() {
    this.onSaveAndDraft();
    this.isSubmit=true;
   
  }


  async onWorkDurationChange(id: any) {
    this.WorkDurationId = id;
    if(id == null){
      this.isLessthenNinetyDays = false;
      this.InitializeComponent();
    }
    else{
      const selectedDurationObj = this.workDurationLst.find((x: any) => x.id == id);
      const parts = selectedDurationObj.duration.split('-');
      const fromDate = parts[0].trim();
      const toDate = parts[1].replace(/\(.*?\)/, '').trim();
     
      this.FromDate = this.convertToDate(fromDate);
      this.ToDate = this.convertToDate(toDate);
  
      this.GetTargetAndAchievedDetails();
      this.workDurationChange.emit(id);
      await this.getFormList(this.WorkDurationId);
      await this.GetCRStatusDetails();
    }
    
  }

  convertToDate(dateStr: string): Date | null {
    if (!dateStr) return null;
  
    // Expecting format: DD/MM/YYYY
    const [day, month, year] = dateStr.split('/').map(Number);
  
    // Create a JS Date object (month is 0-based)
    return new Date(year, month - 1, day);
  }

  restrictDecimalInput(event: any): void {
    let value = event.target.value;

    value = value
      .replace(/[^0-9.]/g, '')  // Remove non-numeric characters except "."
      .replace(/(\..*?)\./g, '$1') // Prevent multiple dots
      .replace(/^(\d*\.\d{2}).*/, '$1'); // Allow only two decimal places

    event.target.value = value;
  }

  onInputChange(event: any, formGroup: any,controlName: any): void {
    let value = event.target.value;

    // Remove non-numeric characters except "."
    value = value.replace(/[^0-9.]/g, '');

    // Prevent multiple dots
    value = value.replace(/(\..*?)\./g, '$1');

    // Restrict to two decimal places
    value = value.replace(/^(\d*\.\d{2}).*/, '$1');

    event.target.value = value;

    if (controlName) {
      const control = this.getFormGroup(formGroup).get(controlName);
      if (control) {
        control.setValue(value, { emitEvent: false });
        control.updateValueAndValidity(); 
      }
    }
  }

  getFormValidationErrors() {
    const errors: any[] = [];
  
    Object.keys(this.targetAndAchievedForm.controls).forEach((formName) => {
      const formGroup = this.targetAndAchievedForm.get(formName);
  
      const localizedFormName = FormNames[formName as keyof typeof FormNames] || formName;
      
      if (formGroup instanceof FormGroup) {
        Object.keys(formGroup.controls).forEach((controlName) => {
          const control = formGroup.get(controlName);
          if (control && control.invalid) {
            
            errors.push({
              formName: localizedFormName,
              rowNo: this.getSrNumber(formName,controlName.split('_')[0]),
              controlName: controlName.split('_')[1],
              // controlName: controlName.replace(/_/g, ' '), 
            });
          }
        });
      } else if (formGroup && formGroup.invalid) {
        errors.push({
          formName: 'Main Form',
          rowNo: formName.split('_')[0],
          controlName: formName.replace(/_/g, ' '),
        });
      }
    });
  
    return errors;
  }
  
  getSrNumber(formName:any,MasterId: any){
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData[formName];
    return dataModel.find(x=>x.MasterId == MasterId)?.SrNo;
  }

  isOtherDetailsDisabled(): boolean {
    return !(this.RoleId == Roles.Assistant || this.RoleId == Roles.Superwiser) || !this.isSubmitAndForwardVisible; 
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
      'Table1',
      'Table2',
      'Table3',
      'Table4',
      'Table5',
      'footerSection'
    ];

    // Sections that should not be split
    const noSplitSections = [
      // 'Table1',
      'Table2',
      'Table3',
      'Table4',
      'Table5',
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

  onDownloadPDF() {
    this.downloadPDF({
      elementId: 'appraisalreport',
      fileName: 'appraisal-report.pdf',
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
  
  getApplicableText(formGroupName: string, controlName: string): string {
    const formGroup = this.getFormGroup(formGroupName);
    const value = formGroup?.get(controlName)?.value;
    const match = this.ddlApplicableOrNot.find(opt => opt.value === value);
    return match?.text || '-';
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
usedValues :any = [];

isItemDisabled = (item: any): boolean => {
  return this.usedValues.includes(item.dataItem.id);
};
  
}
