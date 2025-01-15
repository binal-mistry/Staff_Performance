import { Component, OnInit } from '@angular/core';
import { SelectEvent } from '@progress/kendo-angular-layout';

@Component({
  selector: 'app-staff-performance-dashboard',
  templateUrl: './staff-performance-dashboard.component.html',
  styleUrls: ['./staff-performance-dashboard.component.scss']
})
export class StaffPerformanceDashboardComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }
  public onTabSelect(tabid: SelectEvent): void{
debugger
  }
}
