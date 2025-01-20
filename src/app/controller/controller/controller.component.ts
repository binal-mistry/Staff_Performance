import { Component, OnInit } from '@angular/core';
import { HeaderService } from 'src/app/core/services/header.service';
declare var bootstrap: any;
@Component({
  selector: 'app-controller',
  templateUrl: './controller.component.html',
  styleUrls: ['../common.scss','./controller.component.scss']
})
export class ControllerComponent implements OnInit {

  constructor(public header: HeaderService) { }

  ngOnInit(): void {
  }

}
