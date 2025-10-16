import { Component, OnInit, Input } from '@angular/core';
import { SelectEvent } from '@progress/kendo-angular-layout';
import { Router } from '@angular/router';
import { LoginService } from 'src/app/core/services/login.service';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { firstValueFrom } from 'rxjs';
import { StaffPerformanceDashboardService } from './staff-performace-dashboard.service';
import { Roles } from 'src/app/core/enums/enums';

@Component({
  selector: 'app-staff-performance-dashboard',
  templateUrl: './staff-performance-dashboard.component.html',
  styleUrls: ['./staff-performance-dashboard.component.scss']
})
export class StaffPerformanceDashboardComponent implements OnInit {

  tabList: any[] = [
    { name: "परिशिष्ठ-अ", id: 1 },
    { name: "लक्षांक आणि साध्य", id: 2 },
    { name: "परिशिष्ठ-ब", id: 3 },
    { name: "परिशिष्ठ-क", id: 4 },
    { name: "परिशिष्ठ-ड", id: 5 },
  ];
    activeChartTab: any = 2;
    SelectedOfficerData: any;

    RoleId: any = null;
    FormList: any = [];

  constructor(private router: Router,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService: StaffPerformanceDashboardService,
    private loginService: LoginService) { 
      this.RoleId = this.loginService.currentUserValue()?.role_id;
    }

  ngOnInit() {
    this.SelectedOfficerData = history.state.data;

    if(this.RoleId == Roles.TAO || this.RoleId == Roles.CAO || this.RoleId == Roles.Superwiser || this.RoleId == Roles.Assistant){
      this.activeChartTab = 2
    }
    if(this.RoleId == Roles.Establishment){
      this.activeChartTab = 1
    }
    this.getFormList()
  }

  async getFormList() {
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetFormList());
    if (result) {
      this.FormList = JSON.parse(result.Data);
    }
  }

  public onTabSelect(tabid: SelectEvent): void{
    this.activeChartTab = tabid;
  }

  updateActiveChartTab(newTabValue: any): void {
    this.activeChartTab = newTabValue;
  }

  public Back(){
    this.router.navigate([`/controller/order-detail`]);
  }
}
