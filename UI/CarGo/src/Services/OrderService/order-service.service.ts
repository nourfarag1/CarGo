import { Injectable } from '@angular/core';
import { environment } from '../../app/environment/env';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderServiceService {

  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  updateOrderStatus(orderId: number, status: string): Observable<void> {
    const url = `${this.baseUrl}/Order/order/${orderId}/UpdateStatus`;
    return this.http.put<void>(url, JSON.stringify(status), {
      headers: { 'Content-Type': 'application/json' }
    });
  }


}
