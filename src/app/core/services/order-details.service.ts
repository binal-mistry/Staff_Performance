import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { RoleLocationModel } from '../models/UserModels';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderDetailsService {

  constructor(public http: HttpClient) { }

  private detailsOfOrderUrl: string = environment.StaffPerformanceUrl + 'PerformanceAppraisal/GetDetailsOfOrder';

  GetDetailsOfOrder(data: RoleLocationModel){
    const body = JSON.stringify(data);
    const header = {
      headers: new HttpHeaders(
        {
          // 'Authorization': 'Bearer ' + this.authenticationService.currentUserValue.token,
          'Content-Type': 'application/json'
        })
    }
    // return 0;
    return this.http.post(this.detailsOfOrderUrl, body, { headers: header.headers })
  }
}
