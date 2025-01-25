import { Component, OnInit } from '@angular/core';
import { LoginService } from 'src/app/core/services/login.service';
import { StaffPerformanceDashboardService } from '../staff-performace-dashboard.service';
import { RoleLocationModel } from 'src/app/core/models/UserModels';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { TargetAndAchievedModel, TargetAndAchievedData, TargetAchievedDetails, TargetAndAchievedDataModel, TargetAchievedOtherDetails } from 'src/app/core/models/target-achieved-models';
import { TileLayoutResizeHandleDirective } from '@progress/kendo-angular-layout';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-appraisal-report',
  templateUrl: './appraisal-report.component.html',
  styleUrls: ['./appraisal-report.component.scss']
})
export class AppraisalReportComponent implements OnInit {

  targetAndAchievedForm: FormGroup;

  ReportingInnovativeAvg: any = 0;
  ReviewingInnovativeAvg: any = 0;
  ReportingQualityAvg: any = 0;
  ReviewingQualityAvg: any = 0;
  TotalReportingGrade: any = 0;
  TotalReviewingGrade: any = 0;
  Date: any = 0;
  Place: any = 0;
  Signature: any = 0;

  selectedTasks: { [formGroupKey: string]: Set<number> } = {};

  constructor(private router: Router,
    private toastr: ToastrService,
    private loginService: LoginService,
    private staffPerformanceDashboardService: StaffPerformanceDashboardService,
    private fb: FormBuilder) {
    this.targetAndAchievedForm = this.fb.group({
      TaskDetailsData: this.fb.group({}),
      HorticultureData: this.fb.group({}),
      SoilConservationData: this.fb.group({}),
      SoulData: this.fb.group({}),
      AgriculturalData: this.fb.group({}),
      TargetAchievedOtherDetails: this.fb.group({})
    });
  }

  roleName: any = "reporting officer"
  TargetAndAchievedDetails: TargetAndAchievedData;
  TaskList: any[];
  TaskDetailsTaskList: any[];
  HorticultureTaskList: any[];
  SoilConservationTaskList: any[];

  ddlApplicableOrNot = [
    { value: true, text: 'Yes' },
    { value: false, text: 'No' },
  ];

  ngOnInit() {
    this.InitializeComponent();
  }

  async InitializeComponent() {
    this.selectedTasks = {
      TaskDetailsData: new Set(),
      HorticultureData: new Set(),
      SoilConservationData: new Set(),
    };
    await this.getTaskList();
    await this.GetTargetAndAchievedDetails();
  }

  initializeFormGroups(): void {
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData;

    // Create dynamic controls for existing data
    Object.keys(dataModel).forEach((key) => {
      if (key !== 'TargetAchievedOtherDetails') { // Skip the new property
        const formGroup = this.targetAndAchievedForm.get(key) as FormGroup;

        dataModel[key].forEach((item: any) => {

          const validators = [
            // Validators.required
          ];

          if (item.SectionId === 1 || item.SectionId === 3) {
            // validators.push(Validators.min(0));
            validators.push(Validators.max(item.Marks)); // Set max based on item.Marks
          }

          formGroup.addControl(`${item.MasterId}_TaskId`, this.fb.control(item.TaskId));
          formGroup.addControl(`${item.MasterId}_ApplicableOrNot`, this.fb.control(item.ApplicableOrNot));
          formGroup.addControl(`${item.MasterId}_Target`, this.fb.control(item.Target, validators));
          formGroup.addControl(`${item.MasterId}_Achieved`, this.fb.control(item.Achieved, validators));
          formGroup.addControl(`${item.MasterId}_ReportingOfficerGrade`, this.fb.control(item.ReportingOfficerGrade, validators));
          formGroup.addControl(`${item.MasterId}_ReviewingOfficerGrade`, this.fb.control(item.ReviewingOfficerGrade, validators));
        });
      }
      if (key == 'TargetAchievedOtherDetails') {
        this.ReportingInnovativeAvg = dataModel[key]?.ReportingInnovativeAvg,
          this.ReviewingInnovativeAvg = dataModel[key]?.ReviewingInnovativeAvg,
          this.ReportingQualityAvg = dataModel[key]?.ReportingQualityAvg,
          this.ReviewingQualityAvg = dataModel[key]?.ReviewingQualityAvg,
          this.TotalReportingGrade = dataModel[key]?.TotalReportingGrade,
          this.TotalReviewingGrade = dataModel[key]?.TotalReviewingGrade,
          this.Date = dataModel[key]?.Date,
          this.Place = dataModel[key]?.Place,
          this.Signature = dataModel[key]?.Signature
      }
    });

    // const targetAchievedOtherDetailsFormGroup = this.fb.group({
    //   Date: [null, Validators.required],
    //   Place: [null, Validators.required],
    //   Signature: [null, Validators.required],
    // });

    // this.targetAndAchievedForm.setControl('TargetAchievedOtherDetails', targetAchievedOtherDetailsFormGroup);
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
      workdurationid: null,
      employeeid: null,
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
      this.subscribeToGradeChanges();

      // Populate with default "Yes" values for rows
      this.TargetAndAchievedDetails?.TargetAchievedData?.TaskDetailsData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('TaskDetailsData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          // this.applicableSelections['TaskDetailsData_' + item.MasterId] = true; // Default to "Yes"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.HorticultureData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('HorticultureData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          // this.applicableSelections['HorticultureData_' + item.MasterId] = true; // Default to "Yes"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.SoilConservationData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('SoilConservationData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          // this.applicableSelections['SoilConservationData_' + item.MasterId] = true; // Default to "Yes"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.SoulData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('SoulData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          // this.applicableSelections['SoulData_' + item.MasterId] = true; // Default to "Yes"
        }
      });

      this.TargetAndAchievedDetails?.TargetAchievedData?.AgriculturalData?.forEach(item => {
        if (!item.IsCompulsory && item.SectionId === 1 && item.TaskId == null) {
          this.getFormGroup('AgriculturalData').get(item.MasterId + '_ApplicableOrNot').setValue(true, { emitEvent: false });
          // this.applicableSelections['AgriculturalData_' + item.MasterId] = true; // Default to "Yes"
        }
      });
    }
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

  subscribeToGradeChanges(): void {
    const dataModel = this.TargetAndAchievedDetails.TargetAchievedData;

    Object.keys(dataModel).forEach((key) => {
      if (key !== 'TargetAchievedOtherDetails') {
        const formGroup = this.targetAndAchievedForm.get(key) as FormGroup;

        // Subscribe to changes for each control with SectionId = 1
        dataModel[key].forEach((item: any) => {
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

    this.ReportingInnovativeAvg = reportingOfficerInnovativeAvg
    this.ReviewingInnovativeAvg = reviewingOfficerInnovativeAvg


    const reportingOfficerQualityAvg = countQuality > 0 ? totalReportingOfficerQualityGrade / countQuality : 0;
    const reviewingOfficerQualityAvg = countQuality > 0 ? totalReviewingOfficerQualityGrade / countQuality : 0;

    this.ReportingQualityAvg = reportingOfficerQualityAvg;
    this.ReviewingQualityAvg = reviewingOfficerQualityAvg;

    this.TotalReportingGrade = totalReportingOfficerTotal + this.ReportingInnovativeAvg + this.ReportingQualityAvg;
    this.TotalReviewingGrade = totalReviewingOfficerTotal + this.ReviewingInnovativeAvg + this.ReviewingQualityAvg;
  }

  getTargetAndAchievedData(): TargetAndAchievedDataModel | null {
    if (!this.targetAndAchievedForm.valid) {
      this.targetAndAchievedForm.markAllAsTouched();
      // return null; // Return null if any form control is invalid
    }

    const dataModel: TargetAndAchievedDataModel = {
      TaskDetailsData: this.collectFormData('TaskDetailsData'),
      HorticultureData: this.collectFormData('HorticultureData'),
      SoilConservationData: this.collectFormData('SoilConservationData'),
      SoulData: this.collectFormData('SoulData'),
      AgriculturalData: this.collectFormData('AgriculturalData'),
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
      ApplicableOrNot: formGroup.get(`${item.MasterId}_ApplicableOrNot`)?.value || null,
      Target: formGroup.get(`${item.MasterId}_Target`)?.value || null,
      Achieved: formGroup.get(`${item.MasterId}_Achieved`)?.value || null,
      ReportingOfficerGrade: formGroup.get(`${item.MasterId}_ReportingOfficerGrade`)?.value || null,
      ReviewingOfficerGrade: formGroup.get(`${item.MasterId}_ReviewingOfficerGrade`)?.value || null
    }));
  }

  private collectTargetAchievedOtherDetails(): TargetAchievedOtherDetails {
    const targetAchievedOtherDetails: TargetAchievedOtherDetails = {
      ReportingInnovativeAvg: this.ReportingInnovativeAvg,
      ReviewingInnovativeAvg: this.ReviewingInnovativeAvg,
      ReportingQualityAvg: this.ReportingQualityAvg,
      ReviewingQualityAvg: this.ReviewingQualityAvg,
      TotalReportingGrade: this.TotalReportingGrade,
      TotalReviewingGrade: this.TotalReviewingGrade,
      Date: this.Date,
      Place: this.Place,
      Signature: this.Signature
    }
    return targetAchievedOtherDetails;
  }

  onSaveAndDraft() {
    const targetAndAchievedData = this.getTargetAndAchievedData()
    var obj = {
      check: 2,
      workdurationid: null,
      employeeid: null,
      userid: this.loginService.currentUserValue()?.id,
      TaskDetailsData: targetAndAchievedData.TaskDetailsData,
      HorticultureData: targetAndAchievedData.HorticultureData,
      SoilConservationData: targetAndAchievedData.SoilConservationData,
      SoulData: targetAndAchievedData.SoulData,
      AgriculturalData: targetAndAchievedData.AgriculturalData,
      TargetAchievedOtherDetails: targetAndAchievedData.TargetAchievedOtherDetails,
    }
    console.log(obj);
  }
}
