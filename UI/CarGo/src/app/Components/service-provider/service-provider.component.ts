import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../Services/API/api-services.service';
import { SignalRService } from '../../../Services/SignalR/signal-rservice.service';
import { Router } from '@angular/router';
import { ProviderService } from '../../../Services/ProviderService/provider-service.service';

@Component({
  selector: 'app-provider-screen',
  templateUrl: './service-provider.component.html',
  styleUrls: ['./service-provider.component.css'],
})
export class ProviderScreenComponent implements OnInit {
  providerId: string = '';  // Store providerId
  fullName: string = '';   // Full name of the provider
  userName: string = '';   // Username of the provider
  totalEarnings: number = 0;  // Total earnings of the provider
  previousOrders: any[] = [];  // List of previous orders
  notifications: any[] = [];  // List of notifications

  constructor(
    private apiService: ApiService,
    private signalRService: SignalRService,
    private providerService: ProviderService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadUserData();
    this.loadProviderData();
    this.loadNotifications();
    this.loadPreviousOrders();
  }

  loadUserData() {
    // Load user data from localStorage
    const userData = JSON.parse(localStorage.getItem('userData')!);

    if (userData) {
      this.providerId = userData.id; // Make sure providerId is saved in userData
      console.log('Provider ID:', this.providerId); // Check the providerId in console for verification
      this.fullName = userData.fullName;
      this.userName = userData.userName;
    }
  }

  loadPreviousOrders() {
    // Ensure the providerId exists before making the API call
    if (this.providerId) {
      this.providerService.getPreviousOrders(this.providerId).subscribe(
        (orders) => {
          this.previousOrders = orders;  // Assign returned orders to the previousOrders array
          console.log('Previous Orders:', this.previousOrders); // Check the orders in console for verification
        },
        (error) => {
          console.error('Failed to fetch previous orders:', error); // Handle error if any
        }
      );
    }
  }

  loadProviderData() {
    // Fetch total earnings for the provider
    this.apiService.getEarnings(this.providerId).subscribe((earnings) => {
      this.totalEarnings = earnings;
    });

    // Uncomment if you need to load previous orders in this method too
    // this.apiService.getPreviousOrders(this.providerId).subscribe((orders) => {
    //   this.previousOrders = orders;
    // });
  }

  loadNotifications() {
    this.signalRService.receiveProviderNotification().subscribe((notification: any) => {
      console.log('Provider notification received:', notification);
      this.notifications.push(notification);
    });
  }

  navigateToOrderScreen() {
    // Navigate to the order screen
    this.router.navigate(['/providerOrder']);
  }
}
