import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EstablishmentSectionComponent } from './establishment-section/establishment-section.component';
import { StaffPerformanceDashboardRoutingModule } from './staff-performance-routing.module';
import { AllLibrariesModule } from '../../../../shared/modules/all-libraries/all-libraries.module';
import { GridModule } from '@progress/kendo-angular-grid';
import { StaffPerformanceDashboardComponent } from './staff-performance-dashboard.component';
import { AppraisalReportComponent } from './appraisal-report/appraisal-report.component';
import { ReportingOfficerSectionComponent } from './reporting-officer-section/reporting-officer-section.component';
import { ReviewingOfficerSectionComponent } from './reviewing-officer-section/reviewing-officer-section.component';
import { SelfAppraisalComponent } from './self-appraisal/self-appraisal.component';
import { StaffPerformanceDashboardService } from './staff-performace-dashboard.service';
import { NinetyDaysCrComponent } from './ninety-days-cr/ninety-days-cr.component';
import { StaffApprovalReportComponent } from './staff-approval-report/staff-approval-report.component';
import { AppraisalReportNewComponent } from './appraisal-report-new/appraisal-report-new.component';

@NgModule({
    declarations: [
        StaffPerformanceDashboardComponent,
        EstablishmentSectionComponent,
        AppraisalReportComponent,
        ReportingOfficerSectionComponent,
        ReviewingOfficerSectionComponent,
        SelfAppraisalComponent,
        NinetyDaysCrComponent,
        StaffApprovalReportComponent,
        AppraisalReportNewComponent
    ],
    imports: [
        CommonModule,
        AllLibrariesModule,
        StaffPerformanceDashboardRoutingModule,
        GridModule
    ],
    providers: [
        StaffPerformanceDashboardService
    ]
})
export class StaffPerformanceDashboardModule { }