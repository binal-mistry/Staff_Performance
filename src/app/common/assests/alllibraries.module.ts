import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';



import { FloatingLabelModule } from '@progress/kendo-angular-label';
import { TextBoxModule } from '@progress/kendo-angular-inputs';

import { GridModule,PDFModule, ExcelModule } from '@progress/kendo-angular-grid';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';
import { DialogsModule } from '@progress/kendo-angular-dialog';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { DateInputsModule, MultiViewCalendarModule } from '@progress/kendo-angular-dateinputs';
import { IntlModule } from '@progress/kendo-angular-intl';
import { EditorModule } from '@progress/kendo-angular-editor';
import { ExcelExportModule } from '@progress/kendo-angular-excel-export';
import { IndicatorsModule } from '@progress/kendo-angular-indicators';
import { LabelModule } from '@progress/kendo-angular-label';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { ListViewModule } from '@progress/kendo-angular-listview';
import { TooltipModule } from '@progress/kendo-angular-tooltip';
import { TreeViewModule } from '@progress/kendo-angular-treeview';
import { PopupModule } from '@progress/kendo-angular-popup';
import { ColorPickerModule } from '@progress/kendo-angular-inputs';

import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { UploadsModule } from '@progress/kendo-angular-upload';
import { TreeListModule } from "@progress/kendo-angular-treelist";

import { LayoutModule } from '@progress/kendo-angular-layout';

// Image Slider
// import { IvyCarouselModule } from "angular-responsive-carousel";
// import { FormatWithCommasPipe } from '../pipes/format-with-commas.pipe';
// import { INRNumberFormatDirective } from '../directives/inrnumber-format.directive';






@NgModule({
  declarations: [
    //FormatWithCommasPipe,
    //INRNumberFormatDirective
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    GridModule,
    PDFModule,
    ExcelModule,
    DropDownsModule,
    DialogsModule,
    ButtonsModule,
    DateInputsModule,
    IntlModule,
    EditorModule,
    ExcelExportModule,
    IndicatorsModule,
    InputsModule,
    LabelModule,
    ListViewModule,
    LayoutModule,
    HttpClientModule,
    UploadsModule,
    TooltipModule,
    TreeViewModule,
    PopupModule,
    ColorPickerModule,
    FloatingLabelModule,
    TextBoxModule,
    TreeListModule,

    // Image Slider
   // IvyCarouselModule,
    MultiViewCalendarModule

    


  ],
  exports:[
    
    FormsModule,
    ReactiveFormsModule,
    GridModule,
    PDFModule,
    ExcelModule,
    DropDownsModule,
    DialogsModule,
    ButtonsModule,
    DateInputsModule,
    IntlModule,
    EditorModule,
    ExcelExportModule,
    IndicatorsModule,
    InputsModule,
    LabelModule,
    ListViewModule,
    LayoutModule,
    HttpClientModule,
    UploadsModule,
    TooltipModule,
    TreeViewModule,
    PopupModule,
    ColorPickerModule,
    FloatingLabelModule,
    TextBoxModule,
    TreeListModule,

    // Image Slider
    // IvyCarouselModule,
    // FormatWithCommasPipe,
    // INRNumberFormatDirective

  ]
})
export class AlllibrariesModule { }
