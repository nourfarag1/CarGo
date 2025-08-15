import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../app/environment/env';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getPendingOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/order/pending`);
  }

  updateOrderStatus(orderId: number, status: string): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/order/update-status/${orderId}?newStatus=${status}`, {});
  }

  getEarnings(providerId: string): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/Order/total-earnings/${providerId}`);
  }

  getUserData(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/user/data`);
  }
}
