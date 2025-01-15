import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { map, defaultIfEmpty } from 'rxjs/operators';
import { HeaderService } from './header.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { LoginResponse, LoginData } from '../models/UserModels';
import { ToastrService } from 'ngx-toastr';


@Injectable({
  providedIn: 'root'
})
export class LoginService {

  public currentUserSubject: BehaviorSubject<LoginData | null>;
  public currentUser: Observable<LoginData | null>;

  constructor(
    public http: HttpClient,
    private headerservice: HeaderService,
    private toastr: ToastrService
  ) {
    let getcurrentuserdata: any = localStorage.getItem('currentUser');
    var userdata = JSON.parse(getcurrentuserdata);
    this.currentUserSubject = new BehaviorSubject<LoginData | null>(userdata);
    this.currentUser = this.currentUserSubject.asObservable();
  }

  private loginUrl: string = environment.StaffPerformanceUrl + 'Login/Login';

  public Login(data: any) {
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.loginUrl, body, { headers: header.headers })
      .pipe(map((user: any) => {
        let userData = JSON.parse(user.Data);
        if (user.IsSuccess == true) {
          this.currentUserSubject.next(userData?.data);

          this.headerservice.setLoggedInUser(userData.data.first_name.trim() + " " + userData.data.last_name.trim());
        }
        else {
          this.toastr.error(user.Message, 'Error');
        }
        localStorage.setItem('currentUser', JSON.stringify(userData?.data));
        return user;
      }));
    ;
  }

  public currentUserValue(): LoginData | null {
    if (this.currentUserSubject == null || this.currentUserSubject.value == null) {
      let getcurrentuserdata: any = localStorage.getItem('currentUser');
      if (getcurrentuserdata) {
        const userdata: LoginData = JSON.parse(getcurrentuserdata);
        this.currentUserSubject = new BehaviorSubject<LoginData | null>(userdata);
      }
    } else {
      let getcurrentuserdata: any = localStorage.getItem('currentUser');
      if (getcurrentuserdata) {
        const userdata: LoginData = JSON.parse(getcurrentuserdata);
        this.currentUserSubject.next(userdata);
      }
    }

    return this.currentUserSubject.value;
  }

}
