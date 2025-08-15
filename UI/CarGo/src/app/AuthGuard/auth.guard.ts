import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthenticationService } from '../../Services/Auth/authentication.service';
import exp from 'constants';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthenticationService, private router: Router) { }

  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    const expectedRole = next.data['role'];
    const userRoles = this.authService.getRole();

    if (!expectedRole || !userRoles.length) {
      this.router.navigate(['/']);
      return false;
    }

    // Check if user has the expected role
    if (userRoles.includes(expectedRole)) {
      return true;
    }

    // If user doesn't have the required role, redirect to their appropriate screen
    if (userRoles.includes('Client')) {
      this.router.navigate(['/client']);
    } else if (userRoles.includes('ServiceProvider')) {
      this.router.navigate(['/serviceProvider']);
    } else {
      console.log(userRoles);
      console.log(expectedRole);
      this.router.navigate(['/']);
    }

    return false;
  }
}