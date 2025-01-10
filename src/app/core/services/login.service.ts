import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  constructor(
    public http: HttpClient
    ) { }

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
    return this.http.post(this.loginUrl, body, { headers: header.headers });
  }
}
