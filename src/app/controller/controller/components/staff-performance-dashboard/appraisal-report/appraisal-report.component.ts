import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-appraisal-report',
  templateUrl: './appraisal-report.component.html',
  styleUrls: ['./appraisal-report.component.scss']
})
export class AppraisalReportComponent implements OnInit {

  constructor() { }

  roleName: any = "reporting officer"
  ngOnInit() {
  }

}
