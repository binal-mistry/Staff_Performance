import { Component, OnInit, Input } from '@angular/core';
import { SelectEvent } from '@progress/kendo-angular-layout';
import { Router, ActivatedRoute } from '@angular/router';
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
  EmployeeId: any = null;
  FormList: any = [];
  WorkDurationId: any = null;
  selectedFormId: any = null;
  fromtabname:any=null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private encryptionService: EncryptionService,
    private staffPerformanceDashboardService: StaffPerformanceDashboardService,
    private loginService: LoginService,
    private activatedRoute: ActivatedRoute,
  ) {
    this.RoleId = this.loginService.currentUserValue()?.role_id;
  }

  ngOnInit() {

    this.activatedRoute.queryParams.subscribe(params => {
      // Retrieve the value from query params
      this.fromtabname = params['fromtabname'];
    });

    this.SelectedOfficerData = history.state.data;

    this.route.paramMap.subscribe((params) => {
      const encryptedId = params.get('id');
      if (encryptedId) {
        this.EmployeeId = parseInt(this.encryptionService.decrypt(encryptedId));
      } else {
        this.EmployeeId = this.loginService.currentUserValue()?.id;
      }
    });

    this.RoleId = this.loginService.currentUserValue()?.role_id;

      if (this.RoleId == Roles.TAO || this.RoleId == Roles.CAO || this.RoleId == Roles.Superwiser || this.RoleId == Roles.Assistant) {
         this.activeChartTab = 2
      }
      if (this.RoleId == Roles.Establishment) {
         this.activeChartTab = 1
      }
      if(this.fromtabname=="requestexplanation"){
        this.activeChartTab=3;
      }
      if(this.fromtabname=="submitexplanation" && this.RoleId == Roles.CAO){
        this.activeChartTab=4;
      }
      if(this.fromtabname=="submitexplanation" && this.RoleId == Roles.TAO){
        this.activeChartTab=5;
      }
      if(this.fromtabname=="recheck"){
        this.activeChartTab=5;
      }
    // if (this.RoleId == Roles.TAO) {
    //   this.activeChartTab = 1;
    // }
    this.getFormList();
  }

  async getFormList(workDurationId?: any) {
    // Store previous selected form
    const prevSelectedFormId = this.selectedFormId;
    const params = {
      employeeId: this.loginService.currentUserValue()?.id,
      role_id: this.RoleId,
      workDurationId: workDurationId || this.WorkDurationId
    };
    const result: any = await firstValueFrom(this.staffPerformanceDashboardService.GetFormList(params));
    if (result) {
      this.FormList = JSON.parse(result.Data).filter((item: any) => item.isdisclose === true);
      // Restore previous selection if exists
      if (prevSelectedFormId) {
        const found = this.FormList.find((item: any) => item.id === prevSelectedFormId);
        if (found) {
          this.selectedFormId = prevSelectedFormId;
        } else if (this.FormList.length > 0) {
          this.selectedFormId = this.FormList[0].id;
        }
      } else if (this.FormList.length > 0) {
        this.selectedFormId = this.FormList[0].id;
      }
    }
  }

  onWorkDurationChange(workDurationId: any) {
    this.WorkDurationId = workDurationId;
    this.getFormList(workDurationId);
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
