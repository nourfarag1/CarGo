import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../app/environment/env';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private apiUrl = environment.apiUrl;
  private tokenKey = 'authToken';
  private currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;

  constructor(private http: HttpClient, private router: Router) {
    this.currentUserSubject = new BehaviorSubject<any>(this.getCurrentUserFromStorage());
    this.currentUser = this.currentUserSubject.asObservable();
  }

  private getCurrentUserFromStorage(): any {
    try {
      const token = localStorage.getItem(this.tokenKey);
      if (token) {
        const decoded = this.decodeToken(token);
        return decoded || null;
      }
    } catch (error) {
      console.error('Error reading user from storage:', error);
      this.logout();
    }
    return null;
  }

  register(registerData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, registerData).pipe(
      catchError(error => {
        console.error('Registration error:', error);
        throw error;
      })
    );
  }

  login(loginData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, loginData).pipe(
      tap(response => {
        if (response && response.token) {
          this.saveToken(response.token);
          localStorage.setItem('currentuser', JSON.stringify(response));
          this.getUserData(loginData.username);
        }
      }),
      catchError(error => {
        console.error('Login error:', error);
        throw error;
      })
    );
  }

  getUserData(username: string): void {
    this.http.get<any>(`${this.apiUrl}/User/${username}`).pipe(
      catchError(error => {
        console.error('Error fetching user data:', error);
        throw error;
      })
    ).subscribe({
      next: (userdata) => {
        localStorage.setItem('userData', JSON.stringify(userdata));
        localStorage.setItem('username', userdata.userName);
      },
      error: (error) => {
        console.error('Error processing user data:', error);
      }
    });
  }

  saveToken(token: string): void {
    try {
      const decoded = this.decodeToken(token);
      if (decoded) {
        localStorage.setItem(this.tokenKey, token);
        this.currentUserSubject.next(decoded);
      } else {
        throw new Error('Invalid token structure');
      }
    } catch (error) {
      console.error('Error saving token:', error);
      this.logout();
    }
  }

  decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch (error) {
      console.error('Token decoding error:', error);
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getRole(): string[] {
    try {
      const token = this.getToken();
      if (token) {
        const decoded = this.decodeToken(token);
        if (decoded && decoded.roles) {
          return Array.isArray(decoded.roles) ? decoded.roles : decoded.roles.split(',');
        }
      }
    } catch (error) {
      console.error('Error getting role:', error);
    }
    return [];
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const decoded = this.decodeToken(token);
      if (!decoded) return false;

      // Check token expiration
      const expirationDate = decoded.exp * 1000; // Convert to milliseconds
      return Date.now() < expirationDate;
    } catch {
      return false;
    }
  }

  logout(): void {
    localStorage.clear();
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  verifyCode(email: string, verificationCode: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/verify`, { email, verificationCode }).pipe(
      catchError(error => {
        console.error('Verification error:', error);
        throw error;
      })
    );
  }
}