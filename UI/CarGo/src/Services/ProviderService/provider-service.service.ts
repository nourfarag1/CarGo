import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '../API/api-services.service';
import { SignalRService } from '../SignalR/signal-rservice.service';
import { environment } from '../../app/environment/env';


@Injectable({
  providedIn: 'root'
})
export class ProviderService {

  private baseUrl = environment.apiUrl; // Replace with your correct API endpoint

  constructor(
    private http: HttpClient,
    private apiService: ApiService,
    private signalRService: SignalRService
  ) { }

  // Get the service provider's previous orders
  getPreviousOrders(providerId: string): Observable<any[]> {
    const url = `${this.baseUrl}/Order/provider/${providerId}`;  // Construct URL with providerId
    return this.http.get<any[]>(url).pipe(  // Make the API call
      catchError((error) => {
        console.error('Error fetching previous orders:', error);
        return throwError(() => new Error('Failed to fetch previous orders'));
      })
    );
  }

  getPendingOrders(): Observable<any[]> {
    const url = `${this.baseUrl}/Order/PendingOrders`;  // Update with your endpoint
    return this.http.get<any[]>(url);
  }

  activateOrder(
    orderId: number,
    providerId: string,
    providerLat: number,
    providerLng: number
  ): Observable<any> {
    const url = `${this.baseUrl}/Order/order/${orderId}/activate`;  // Endpoint from the controller
    const params = {
      providerLat: providerLat.toString(),
      providerLng: providerLng.toString(),
      serviceProviderId: providerId,
    };

    return this.http.put<any>(url, null, { params });
  }


  // Get total earnings for the service provider
  getTotalEarnings(providerId: string): Observable<number> {
    return this.apiService.getEarnings(providerId).pipe(
      catchError((error) => {
        console.error('Error fetching earnings:', error);
        return throwError(() => new Error('Failed to fetch total earnings'));
      })
    );
  }

  // Get the service provider's account info
  getProviderData(providerId: string): Observable<any> {
    return this.apiService.getUserData().pipe(
      catchError((error) => {
        console.error('Error fetching provider data:', error);
        return throwError(() => new Error('Failed to fetch provider data'));
      })
    );
  }

  // Send notifications to the provider using SignalR
  getNotifications(providerId: string): Observable<any> {
    this.signalRService.receiveProviderNotification().subscribe((notification) => {
      console.log('Received Notification:', notification);
      return notification;
    });
    return new Observable();
  }

  // Accept or reject an order
  updateOrderStatus(orderId: number, status: string): Observable<any> {
    return this.apiService.updateOrderStatus(orderId, status).pipe(
      catchError((error) => {
        console.error('Error updating order status:', error);
        return throwError(() => new Error('Failed to update order status'));
      })
    );
  }

  // Notify all service providers when a new client request is made
  notifyProviders(payload: any): void {
    this.signalRService.notifyProviders(payload);
  }
}
