// src/app/components/login/login.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../Services/Auth/authentication.service';
import { AuthGuard } from '../../AuthGuard/auth.guard';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthenticationService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }


  navigateToRegister() {
    this.router.navigate(['/register']);
  }

  // filepath: /src/app/Components/login/login.component.ts
  login(): void {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.authService.saveToken(response.token); // Save token locally
          const roles = this.authService.getRole();
          console.log(response.token);
          // Redirect based on role
          if (roles.includes('Client')) {
            this.router.navigate(['/client']);
          } else if (roles.includes('ServiceProvider')) {
            this.router.navigate(['/serviceProvider']);
          } else {
            this.router.navigate(['']);
          }
        },
        error: (err) => {
          console.error('Login failed', err);
          alert('Login failed!');
        }
      });
    }
  }
}

