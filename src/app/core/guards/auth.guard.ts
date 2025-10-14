import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { LoginService } from '../services/login.service';
import { EncryptionService } from '../services/encryption.service';
import { Roles } from '../enums/enums';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private loginService: LoginService,
    private encryptionService: EncryptionService,
    private router: Router) {


  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {


    const userRoleId = this.loginService.currentUserValue()?.role_id; // Get user role from AuthService
    const userId = this.loginService.currentUserValue()?.id; // Get user role from AuthService
    // const requiredRole = route.data['role']; // Get the required role from route data

    // if (!this.loginService.isLoggedIn()) {
    //   // If user is not logged in, redirect to login
    //   this.router.navigate(['/login']);
    //   return false;
    // }
    if (userRoleId == Roles.Assistant || userRoleId == Roles.Superwiser ) {
      const encryptedId = this.encryptionService.encrypt(userId.toString());

      this.router.navigate([`/controller/staff-performance-dashboard/${encryptedId}`]);
      return true;
    }

    return true; // Allow access


  }

}
