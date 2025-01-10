import { Component, OnInit } from '@angular/core';
import { GridDataResult, DataStateChangeEvent } from '@progress/kendo-angular-grid';
import { State, process, AggregateDescriptor, aggregateBy, AggregateResult } from '@progress/kendo-data-query';
import { PageSizes, PageState } from 'src/environments/environment';

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit {
  OrderData: any = [];

  public pageSizes = PageSizes;
  public pageState: State = {
    skip: PageState.skip,
    take: PageState.take
  };

  public gridData: GridDataResult = process(this.OrderData, this.pageState);

  public dataStateChange(state: DataStateChangeEvent): void {
    this.pageState = state;
    this.gridData = process(this.OrderData, this.pageState);
  }


  constructor() { }

  ngOnInit() {
  }

}
