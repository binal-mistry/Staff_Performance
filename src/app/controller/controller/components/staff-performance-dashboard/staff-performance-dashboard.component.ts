import { Component, OnInit } from '@angular/core';
import { SelectEvent } from '@progress/kendo-angular-layout';
import { Router } from '@angular/router';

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
    activeChartTab: any = 1;
    SelectedOfficerData: any;
  constructor(private router: Router) { }

  ngOnInit() {
    this.SelectedOfficerData = history.state.data;
  }
  public onTabSelect(tabid: SelectEvent): void{
    debugger
    this.activeChartTab = tabid;

  }

  public Back(){
    this.router.navigate([`/controller/order-detail`]);
  }
}
