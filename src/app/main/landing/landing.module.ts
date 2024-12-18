import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LandingRoutingModule } from './landing-routing.module';
import { LandingComponent } from './landing/landing.component';
import { AuthloginComponent } from './authlogin/authlogin.component';
import { LoginComponent } from 'src/app/authentication/login/login.component';
import { AllLibrariesModule } from 'src/app/shared/modules/all-libraries/all-libraries.module';


@NgModule({
  declarations: [
    LandingComponent,
    LoginComponent,
    AuthloginComponent
  ],
  imports: [
    CommonModule,
    LandingRoutingModule,
    AllLibrariesModule
  ]
})
export class LandingModule { }
