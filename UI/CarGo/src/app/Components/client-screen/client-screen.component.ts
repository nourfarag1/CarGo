import { Component, OnInit } from '@angular/core';
import { ServicesService } from '../../../Services/ClientServices/services.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-client-screen',
  templateUrl: './client-screen.component.html',
  styleUrls: ['./client-screen.component.css']
})
export class ClientScreenComponent implements OnInit {
  username: string = '';
  fullname: string = '';
  showMap: boolean = false;
  services: any[] = [];
  servicesLoaded: boolean = false; // Track if services should be displayed

  constructor(
    private clientService: ServicesService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData() {
    const userData = JSON.parse(localStorage.getItem('userData')!);

    if (userData) {
      this.username = userData.userName;
      this.fullname = userData.fullName;
      localStorage.setItem('username', this.username);
    }
  }

  navigateToNewOrder() {
    this.router.navigate(['/order']);
  }

  loadServices(): void {
    this.clientService.getAllServices().subscribe({
      next: (data) => {
        this.services = data;
        this.servicesLoaded = true; // Show the services section
        console.log('Services fetched:', this.services);
      },
      error: (error) => {
        console.error('Error fetching services:', error);
      }
    });
  }

  navigateToPreviousOrder() { }

  navigateToAccount() { }
}
