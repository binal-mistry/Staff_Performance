import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ControllerRoutingModule } from './controller-routing.module';
import { ControllerComponent } from './controller/controller.component';
import { ControllerHeaderComponent } from './controller/controller-header/controller-header.component';
import { OrderDetailComponent } from './controller/components/order-detail/order-detail.component';
import { AllLibrariesModule } from '../shared/modules/all-libraries/all-libraries.module';
import { HeaderComponent } from '../layout/header/header.component';
import { RouterModule } from '@angular/router';
import { GridModule } from '@progress/kendo-angular-grid';

@NgModule({
  declarations: [
    ControllerComponent,
    ControllerHeaderComponent,
    OrderDetailComponent,
    HeaderComponent
  ],
  imports: [
    CommonModule,
    ControllerRoutingModule,
    AllLibrariesModule,
    RouterModule,
    GridModule,
  ],
  exports: [
    ControllerComponent,
    ControllerHeaderComponent
  ]
})
export class ControllerModule { }
