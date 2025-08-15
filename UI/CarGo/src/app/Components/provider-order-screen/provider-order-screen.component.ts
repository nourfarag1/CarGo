import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../Services/API/api-services.service';
import { ProviderService } from '../../../Services/ProviderService/provider-service.service';
import { SignalRService } from '../../../Services/SignalR/signal-rservice.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-provider-order-screen',
  templateUrl: './provider-order-screen.component.html',
  styleUrls: ['./provider-order-screen.component.css']
})
export class ProviderOrderScreenComponent implements OnInit {
  providerId: string = '';
  fullName: string = '';
  userName: string = '';
  totalEarnings: number = 0;
  latitude: number = 0;
  longitude: number = 0;
  pendingOrders: any[] = [];
  selectedOrder: any = null;
  providerConnId: string = '';

  constructor(
    private apiService: ApiService,
    private providerService: ProviderService,
    private signalRService: SignalRService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadProviderData();
    this.getLocation()
      .then(() => {
        this.loadPendingOrders();
      })
      .catch(() => {
        console.error('Failed to fetch provider location.');
        this.loadPendingOrders();
      });


  }

  loadProviderData() {
    const userData = JSON.parse(localStorage.getItem('userData')!);
    if (userData) {
      this.providerId = userData.id;
      this.fullName = userData.fullName;
      this.userName = userData.userName;

      this.apiService.getEarnings(this.providerId).subscribe({
        next: (earnings) => {
          this.totalEarnings = earnings;
        },
        error: (error) => {
          console.error('Failed to fetch earnings:', error);
        }
      });
    }
  }

  loadPendingOrders() {
    this.providerService.getPendingOrders().subscribe({
      next: (orders: any[]) => {
        this.pendingOrders = orders.map((order) => ({
          orderId: order.orderId,
          clientUsername: order.clientFullname,
          serviceName: order.serviceName,
          basePrice: order.basePrice,
          clientLat: order.clientLat,
          clientLng: order.clientLng,
          distance: this.calculateDistance(order.clientLat, order.clientLng),
          connectionId: order.connectionId
        }));
        console.log('Pending Orders:', this.pendingOrders);
      },
      error: (error) => {
        console.error('Failed to fetch pending orders:', error);
      }
    });
  }

  calculateDistance(clientLat: number, clientLng: number): number {
    if (this.latitude === 0 || this.longitude === 0) {
      return 0;
    }

    const toRadians = (degrees: number) => degrees * (Math.PI / 180);
    const earthRadius = 6371;

    const dLat = toRadians(clientLat - this.latitude);
    const dLng = toRadians(clientLng - this.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(this.latitude)) * Math.cos(toRadians(clientLat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = earthRadius * c;

    return parseFloat(distance.toFixed(2));
  }

  getLocation(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.latitude = position.coords.latitude;
            this.longitude = position.coords.longitude;
            resolve();
          },
          (error) => {
            console.error('Error retrieving location', error);
            reject();
          }
        );
      } else {
        reject();
      }
    });
  }

  selectOrder(order: any) {
    this.selectedOrder = this.selectedOrder === order ? null : order;
    console.log('Selected Order:', this.selectedOrder);
    sessionStorage.setItem('ClientName', order.clientUsername);
    sessionStorage.setItem('ServiceName', order.serviceName);
    sessionStorage.setItem('OrderId', order.orderId);
    sessionStorage.setItem('TotalPrice', order.basePrice);
  }

  acceptOrder(orderId: number): void {
    if (!this.providerId || !this.latitude || !this.longitude) {
      console.error('Missing required provider data');
      return;
    }

    const providerConnId = this.signalRService.getConnectionId();
    if (!providerConnId) {
      console.error('Provider connection ID is missing');
      return;
    }

    console.log('Provider Connection ID:', providerConnId);
    this.providerService.activateOrder(orderId, this.providerId, this.latitude, this.longitude).subscribe({
      next: (response) => {
        console.log('Order activated:', response);
        const selectedOrder = this.pendingOrders.find(order => order.orderId === orderId);

        if (selectedOrder?.connectionId) {
          // Store connection IDs with consistent keys
          sessionStorage.setItem('clientConnId', selectedOrder.connectionId);
          sessionStorage.setItem('providerConnId', providerConnId);

          this.signalRService.notifyClient(
            orderId,
            this.providerId,
            this.latitude,
            this.longitude,
            this.fullName,
            selectedOrder.distance,
            selectedOrder.basePrice,
            selectedOrder.connectionId,
            providerConnId
          );

          this.pendingOrders = this.pendingOrders.filter(order => order.orderId !== orderId);
          this.selectedOrder = null;
          this.router.navigate(['/active-order-provider']);
        }
      },
      error: (error) => {
        console.error('Failed to activate order:', error);
      }
    });
  }

  rejectOrder(orderId: number) {
    this.pendingOrders = this.pendingOrders.filter(order => order.orderId !== orderId);
    if (this.selectedOrder?.orderId === orderId) {
      this.selectedOrder = null;
    }
  }
}