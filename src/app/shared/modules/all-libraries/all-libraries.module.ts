import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { GridModule } from '@progress/kendo-angular-grid';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { DialogModule } from '@progress/kendo-angular-dialog';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ButtonsModule,
    GridModule,
    InputsModule,
    DialogModule,
    DropDownsModule
  ],
  exports: [
    ButtonsModule,
    GridModule,
    InputsModule,
    DialogModule,
    DropDownsModule
  ]
})
export class AllLibrariesModule { }
