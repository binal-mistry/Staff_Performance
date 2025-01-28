import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HeaderService } from 'src/app/core/services/header.service';
import { LoginService } from 'src/app/core/services/login.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  public UserName: any;

  constructor(private router: Router,
    private headerservice: HeaderService,
    private loginService: LoginService
    ) {
      this.UserName =  this.loginService.currentUserValue().first_name.trim() + " " + this.loginService.currentUserValue().last_name.trim();
     }

  ngOnInit() {
  }

  logout(){
    localStorage.removeItem('myData');
    localStorage.removeItem('currentUser');
    this.router.navigate([`/login`]);
  }
}
