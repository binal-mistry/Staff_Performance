import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HeaderService {

  public loggedInUserName = null;
  constructor() { }

  
  public setLoggedInUser(userName : any){
    this.loggedInUserName = userName;
  }
}
