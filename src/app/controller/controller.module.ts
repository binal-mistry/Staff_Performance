import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ControllerRoutingModule } from './controller-routing.module';
import { ControllerComponent } from './controller/controller.component';
import { ControllerHeaderComponent } from './controller/controller-header/controller-header.component';
import { OrderDetailComponent } from './controller/components/order-detail/order-detail.component';
import { AllLibrariesModule } from '../shared/modules/all-libraries/all-libraries.module';
import { HeaderComponent } from '../layout/header/header.component';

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
    AllLibrariesModule
  ]
})
export class ControllerModule { }
