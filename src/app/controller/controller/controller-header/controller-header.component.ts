import { Component, OnInit } from '@angular/core';
import { HeaderService } from 'src/app/common/services/header.service';

@Component({
  selector: 'app-controller-header',
  templateUrl: './controller-header.component.html',
  styleUrls: ['./controller-header.component.scss']
})
export class ControllerHeaderComponent implements OnInit {
  UserName: any;

  constructor(public header: HeaderService) { 
    //this.UserName = loginauthservices.currentUserValue()?.loginusername;
  }

  ngOnInit() {
  }
  logout(){

  }
}
