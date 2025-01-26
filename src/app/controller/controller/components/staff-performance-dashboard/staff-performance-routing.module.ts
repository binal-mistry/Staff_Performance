import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StaffPerformanceDashboardComponent } from './staff-performance-dashboard.component';
const routes: Routes = [
    {
      path: ':id',
      component: StaffPerformanceDashboardComponent,
    }
]
@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
  })
  export class StaffPerformanceDashboardRoutingModule { }
  