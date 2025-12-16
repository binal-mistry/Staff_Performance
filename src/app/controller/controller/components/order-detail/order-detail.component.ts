import { Component, OnInit } from '@angular/core';
import { GridDataResult, DataStateChangeEvent } from '@progress/kendo-angular-grid';
import { State, process, AggregateDescriptor, aggregateBy, AggregateResult } from '@progress/kendo-data-query';
import { PageSizes, PageState } from 'src/environments/environment';
import { LoginService } from 'src/app/core/services/login.service';
import { OrderDetailsService } from 'src/app/core/services/order-details.service';
import { firstValueFrom } from 'rxjs';
import { RoleLocationModel } from 'src/app/core/models/UserModels';
import { Router } from '@angular/router';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { OfficeLevel, Roles } from 'src/app/core/enums/enums';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit {
  
  ListType: string = 'pending';
  OrderData: any = [];
  RoleId: any;
  OfficeId: any;
  Roles: any;
  public pageSizes = PageSizes;
  public pageState: State = {
    skip: PageState.skip,
    take: PageState.take
  };

  public gridData: GridDataResult = process(this.OrderData, this.pageState);
  OfficeLevel: typeof OfficeLevel;

  public dataStateChange(state: DataStateChangeEvent): void {
    this.pageState = state;
    this.gridData = process(this.OrderData, this.pageState);
  }


  constructor(
    private loginService: LoginService,
    private router: Router,
    private spinner: NgxSpinnerService,
    private encryptionService: EncryptionService,
    private OrderDetailsService: OrderDetailsService
  ) { 
    this.RoleId = this.loginService.currentUserValue()?.role_id;
    this.OfficeId = this.loginService.currentUserValue()?.office_id;
    this.Roles = Roles;
    this.OfficeLevel = OfficeLevel;

  }

  ngOnInit() {
    this.InitializeComponent();
  }

  async InitializeComponent(){
    await this.GetDetailsOfOrder();
  }

  async GetDetailsOfOrder(){

      const obj:RoleLocationModel & { listtype?: string } = {
        role_id: this.loginService.currentUserValue().role_id || null,
        office_id: this.loginService.currentUserValue().office_id || null,
        location_id: this.loginService.currentUserValue().work_location[0]?.work_location_id || null,
        employeeid: this.loginService.currentUserValue().id || null,
        listtype: this.ListType
      }
      // this.spinner.show();
      const result: any = await firstValueFrom(this.OrderDetailsService.GetDetailsOfOrder(obj));
      if (result) {
        this.OrderData = JSON.parse(result.Data);
        this.gridData = process(this.OrderData, this.pageState);
        // this.spinner.hide()
        console.log(this.OrderData);
      }
  }

  onListTypeChange(type: string) {
    this.ListType = type;
    this.GetDetailsOfOrder();
  }

  ViewDetails(data:any){
    localStorage.removeItem('myData');
    const encryptedId = this.encryptionService.encrypt(data.id.toString());
    localStorage.setItem('myData', JSON.stringify(data));
    //this.router.navigate([`/controller/staff-performance-dashboard/${encryptedId}`],{
    //  state: { data: data }
    //});

    this.router.navigate(
      [`/controller/staff-performance-dashboard/${encryptedId}`],
      {
        queryParams: {
          fromtabname: this.ListType
        },
        state: { data: data }
      }
    );

    // this.router.navigate([`/controller/staff-performance-dashboard/${id}`]);
  }

  onApprovalReport(){
    this.router.navigate([`/controller/staff-approval-report`]);
  }
}
