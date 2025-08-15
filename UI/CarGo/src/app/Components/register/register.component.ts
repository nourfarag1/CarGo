import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthenticationService } from '../../../Services/Auth/authentication.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  verificationForm: FormGroup; // Add the verification form
  verificationRequired = false;
  emailSent = false;
  verificationCode = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthenticationService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      fullname: ['', Validators.required],
      role: ['Client', Validators.required]
    });

    // Initialize the verification form
    this.verificationForm = this.fb.group({
      code1: ['', [Validators.required, Validators.pattern('[0-9]')]],
      code2: ['', [Validators.required, Validators.pattern('[0-9]')]],
      code3: ['', [Validators.required, Validators.pattern('[0-9]')]],
      code4: ['', [Validators.required, Validators.pattern('[0-9]')]],
      code5: ['', [Validators.required, Validators.pattern('[0-9]')]],
      code6: ['', [Validators.required, Validators.pattern('[0-9]')]],
    });

  }

  register() {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.verificationRequired = true; // Ensure this is set
          this.emailSent = true; // Optional if used elsewhere
          this.loading = true;
          this.fakeRegistration().then(() => {
            this.loading = false;
            this.verificationRequired = true;  // Show verification card after registration
          });
        },
        error: (err) => {
          console.error(err);
          alert('Registration Failed!');
        }
      });
    }
  }


  verifyCode() {
    //For doing the style I like!!!dashes webta3
    const verificationCode = [
      this.verificationForm.get('code1')?.value,
      this.verificationForm.get('code2')?.value,
      this.verificationForm.get('code3')?.value,
      this.verificationForm.get('code4')?.value,
      this.verificationForm.get('code5')?.value,
      this.verificationForm.get('code6')?.value,
    ].join('');
    console.log('Full Verification Code:', verificationCode);

    if (this.verificationForm.valid) {
      const email = this.registerForm.value.email;
      this.authService.verifyCode(email, verificationCode).subscribe({
        next: (response) => {
          alert('Email Verified');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          alert('Verification Failed!');
        }
      });
    }
  }

  autoFocusNext(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;

    // Move to next input if current input has value
    if (input.value && index < 5) {
      const nextInput = document.querySelectorAll('.code-input')[index + 1] as HTMLInputElement;
      nextInput?.focus();
    }

    // Move to the previous input on backspace if empty
    if (!input.value && index > 0 && event.type === 'deleteContentBackward') {
      const prevInput = document.querySelectorAll('.code-input')[index - 1] as HTMLInputElement;
      prevInput?.focus();
    }
  }

  fakeRegistration() {
    return new Promise((resolve) => {
      setTimeout(resolve, 2000);  // Simulates a 2-second delay
    });
  }

  navigateToLogin(): void {
    this.router.navigate(['login']);
  }
}
