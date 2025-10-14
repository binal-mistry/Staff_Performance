import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { GridModule, PDFModule, ExcelModule } from '@progress/kendo-angular-grid';
import { InputsModule, ColorPickerModule, TextBoxModule } from '@progress/kendo-angular-inputs';
import { DialogModule, DialogsModule } from '@progress/kendo-angular-dialog';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DateInputsModule, MultiViewCalendarModule } from '@progress/kendo-angular-dateinputs';
import { IntlModule } from '@progress/kendo-angular-intl';
import { EditorModule } from '@progress/kendo-angular-editor';
import { ExcelExportModule } from '@progress/kendo-angular-excel-export';
import { IndicatorsModule } from '@progress/kendo-angular-indicators';
import { LabelModule, FloatingLabelModule } from '@progress/kendo-angular-label';
import { ListViewModule } from '@progress/kendo-angular-listview';
import { LayoutModule } from '@progress/kendo-angular-layout';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { UploadsModule } from '@progress/kendo-angular-upload';
import { TooltipModule } from '@progress/kendo-angular-tooltip';
import { TreeViewModule } from '@progress/kendo-angular-treeview';
import { PopupModule } from '@progress/kendo-angular-popup';
import { TreeListModule } from '@progress/kendo-angular-treelist';
import { LoginService } from 'src/app/core/services/login.service';
import { OrderDetailsService } from 'src/app/core/services/order-details.service';
import { TabStripModule } from '@progress/kendo-angular-layout';
import { NgxSpinnerModule } from 'ngx-spinner';
import { SpinnerInterceptor } from 'src/app/core/interceptors/spinner.interceptor';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ButtonsModule,
    GridModule,
    InputsModule,
    DialogModule,
    DropDownsModule,
    ReactiveFormsModule,
    PDFModule,
    ExcelModule,
    DropDownsModule,
    DialogsModule,
    DateInputsModule,
    IntlModule,
    EditorModule,
    ExcelExportModule,
    IndicatorsModule,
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
  exports: [
    ButtonsModule,
    GridModule,
    InputsModule,
    DialogModule,
    DropDownsModule,
    FormsModule,
    ReactiveFormsModule,
    PDFModule,
    ExcelModule,
    DialogsModule,
    ButtonsModule,
    DateInputsModule,
    IntlModule,
    EditorModule,
    ExcelExportModule,
    IndicatorsModule,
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
    TabStripModule
  ],
  providers: [
    LoginService,
    OrderDetailsService,
    { provide: HTTP_INTERCEPTORS, useClass: SpinnerInterceptor, multi: true }
  ]
})
export class AllLibrariesModule { }
