import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ControllerRoutingModule } from './controller-routing.module';
import { ControllerComponent } from './controller/controller.component';
import { ControllerHeaderComponent } from './controller/controller-header/controller-header.component';
import { OrderDetailComponent } from './controller/components/order-detail/order-detail.component';
import { AlllibrariesModule } from '../../app/common/assests/alllibraries.module';

@NgModule({
  declarations: [
    ControllerComponent,
    ControllerHeaderComponent,
    OrderDetailComponent
  ],
  imports: [
    CommonModule,
    ControllerRoutingModule,
    AlllibrariesModule
  ]
})
export class ControllerModule { }
