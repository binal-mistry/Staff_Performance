import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OrderDetailComponent } from './controller/components/order-detail/order-detail.component';
import { AuthGuard } from '../core/guards/auth.guard';

const routes: Routes = [
  { 
    path: 'order-detail',
    component: OrderDetailComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'staff-performance-dashboard',
    loadChildren: () => import('./controller/components/staff-performance-dashboard/staff-performance.module').then(m => m.StaffPerformanceDashboardModule),
  }  
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ControllerRoutingModule { }
