import { Component, OnInit } from '@angular/core';
import { SelectEvent } from '@progress/kendo-angular-layout';
import { Router } from '@angular/router';

@Component({
  selector: 'app-staff-performance-dashboard',
  templateUrl: './staff-performance-dashboard.component.html',
  styleUrls: ['./staff-performance-dashboard.component.scss']
})
export class StaffPerformanceDashboardComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit() {
  }
  public onTabSelect(tabid: SelectEvent): void{

  }

  public Back(){
    this.router.navigate([`/controller/order-detail`]);
  }
}
