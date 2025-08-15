import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-main-screen',
  templateUrl: './main-screen.component.html',
  styleUrl: './main-screen.component.css'
})
export class MainScreenComponent {

  constructor(private router: Router) { }

  navigateToLogin(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
