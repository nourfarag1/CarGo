import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../app/environment/env';

// Define the Service Interface to match your API response structure
export interface Service {
  serviceId: number;    // Matches API's `serviceId`
  name: string;
  description: string;
  basePrice: number;
}

@Injectable({
  providedIn: 'root',
})
export class ServicesService {
  private apiUrl = environment.apiUrl;  // Replace with your correct API endpoint

  constructor(private http: HttpClient) { }

  // Method to fetch all services
  getAllServices(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.apiUrl}/Service`).pipe(
      map((response: any[]) =>
        response.map((service: any) => ({
          serviceId: service.serviceId,
          name: service.name,
          description: service.description,
          basePrice: service.basePrice,
        }))
      ),
      catchError((error) => {
        console.error('Error fetching services:', error);
        return throwError(() => new Error('Failed to fetch services'));
      })
    );
  }

  updateLocation(location: { latitude: number; longitude: number }): Observable<any> {
    const username = localStorage.getItem('username'); // Get the logged-in username
    return this.http.put(`${this.apiUrl}/User/${username}/location`, location);
  }

  getClientData(username: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/User/${username}`);
  }

  createOrder(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/Order/create`, payload);
  }

}
