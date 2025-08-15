import { Component, OnInit, OnDestroy } from '@angular/core';
import { ServicesService } from '../../../Services/ClientServices/services.service';
import { Router } from '@angular/router';
import { SignalRService } from '../../../Services/SignalR/signal-rservice.service';
import { Subscription } from 'rxjs';
import { OrderServiceService } from '../../../Services/OrderService/order-service.service';

@Component({
  selector: 'app-order-page',
  templateUrl: './order-page.component.html',
  styleUrls: ['./order-page.component.css']
})
export class OrderPageComponent implements OnInit, OnDestroy {
  private notificationSubscription?: Subscription;
  latitude: number | null = null;
  longitude: number | null = null;
  center = { lat: 30.0444, lng: 31.2357 };
  zoom: number = 7;
  services: any[] = [];
  selectedService: any = null;
  orderInProgress: boolean = false;
  providerDetails: any = null;
  orderId = 0;

  constructor(
    private clientService: ServicesService,
    private router: Router,
    private signalRService: SignalRService,
    private orderService: OrderServiceService
  ) { }

  ngOnInit(): void {
    this.loadServices();
    this.getCurrentLocation();
    this.setupNotifications();
    this.hubConnectionStarted();


  }

  ngOnDestroy(): void {
    if (this.notificationSubscription) {
      this.notificationSubscription.unsubscribe();
    }
  }

  private setupNotifications(): void {
    this.notificationSubscription = this.signalRService
      .receiveClientNotification()
      .subscribe({
        next: (notification: any) => {
          console.log('Client notification received:', notification);
          if (notification.providerFullName) {
            alert(`Provider ${notification.providerFullName} has accepted your order!`);
            this.handleProviderAcceptance(notification);
            sessionStorage.setItem('ProviderName', notification.providerFullName);
            sessionStorage.setItem('ProviderConnId', notification.providerConnectionId);
          }
        },
        error: (error) => {
          console.error('Error receiving notification:', error);
        }
      });
  }

  private handleProviderAcceptance(notification: any): void {
    console.log('Handling provider acceptance:', notification);
    this.providerDetails = {
      name: notification.providerFullName,
      distance: notification.distance,
      totalPrice: notification.totalPrice,
      location: {
        lat: notification.providerLat,
        lng: notification.providerLng
      },
      connectionId: notification.providerConnectionId
    };
    sessionStorage.setItem('TotalPrice', notification.totalPrice);
    this.orderInProgress = true;
  }

  acceptOrder(): void {
    if (!this.orderId) {
      console.error('Order ID is undefined. Cannot proceed with updating order status.');
      return;
    }

    sessionStorage.setItem('orderId', this.orderId.toString());

    const status = 'InProgress'; // Replace with the desired status as needed

    this.orderService.updateOrderStatus(this.orderId, status).subscribe({
      next: () => {
        console.log('Order status updated successfully.');
        this.router.navigate(['active-order-client']);
      },
      error: (error) => {
        console.error('Error updating order status:', error);
        // Optionally display an error message to the user.
      }
    });
  }


  rejectOrder(): void {
    if (!this.orderId) {
      console.error('Order ID is undefined. Cannot proceed with updating order status.');
      return;
    }

    const status = 'Canceled'; // Replace with the desired status as needed

    this.orderService.updateOrderStatus(this.orderId, status).subscribe({
      next: () => {
        console.log('Order status updated successfully.');
        this.router.navigate(['client']);
      },
      error: (error) => {
        console.error('Error updating order status:', error);
        // Optionally display an error message to the user.
      }
    });
  }

  hubConnectionStarted(): void {
    if (this.signalRService.getConnectionId()) {
      this.updateConnectionId();
    } else {
      setTimeout(() => this.hubConnectionStarted(), 500);
    }
  }

  updateConnectionId(): void {
    const userData = JSON.parse(localStorage.getItem('userData')!);
    const connectionId = this.signalRService.getConnectionId();

    if (userData && connectionId) {
      const userId = userData.id;
      this.signalRService.updateClientConnectionId(userId, connectionId).subscribe({
        next: () => console.log('ConnectionId updated successfully'),
        error: (error) => console.error('Error updating ConnectionId:', error)
      });
    }
  }

  loadServices(): void {
    this.clientService.getAllServices().subscribe({
      next: (data) => {
        this.services = data;
      },
      error: (error) => {
        console.error('Error fetching services:', error);
      }
    });
  }

  selectService(service: any): void {
    this.selectedService = service;
    console.log('Selected Service:', service);
  }

  confirmOrder(): void {
    if (!this.selectedService) {
      alert('Please select a service.');
      return;
    }

    if (this.latitude === null || this.longitude === null) {
      alert('Please enable location to create an order.');
      return;
    }

    const clientData = JSON.parse(localStorage.getItem('userData')!);
    if (!clientData || !clientData.userName) {
      alert('Unable to retrieve client information. Please log in again.');
      return;
    }

    const clientId = clientData.id;
    const payload = {
      clientId: clientId,
      serviceId: this.selectedService.serviceId,
      orderDate: new Date().toISOString(),
      status: 'Pending',
      clientLat: this.latitude,
      clientLng: this.longitude,
      totalPrice: this.selectedService.basePrice,
    };

    this.orderInProgress = true;

    this.clientService.createOrder(payload).subscribe({
      next: (response) => {
        this.orderId = response.orderId; // Assign orderId after order creation.
        console.log('Order created successfully with ID:', this.orderId);
        alert('Your request has been sent!');
        const notification = {
          message: `New order for service ${this.selectedService.name} by client ${clientData.fullName}`,
          timestamp: new Date().toISOString()
        };
        sessionStorage.setItem('ServiceName', this.selectedService.name);
        this.signalRService.notifyProviders(notification);
        console.log('Order Notification:', notification);
        this.selectedService = null;
      },
      error: (error) => {
        console.error('Error creating order:', error);
        alert('There was an error placing your order.');
        this.orderInProgress = false;
      }
    });
  }

  getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.latitude = position.coords.latitude;
          this.longitude = position.coords.longitude;
          this.center = { lat: this.latitude, lng: this.longitude };
          this.zoom = 15;
        },
        (error) => {
          console.error('Error detecting location:', error);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }

  saveLocation(): void {
    if (this.latitude && this.longitude) {
      const location = { latitude: this.latitude, longitude: this.longitude };
      this.clientService.updateLocation(location).subscribe({
        next: () => {
          alert('Location Updated');
        },
        error: (error) => {
          console.error(error);
          alert('Location Update Failed!');
        }
      });
    }
  }
}
