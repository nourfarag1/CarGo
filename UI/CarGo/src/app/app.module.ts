import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './Components/login/login.component';
import { DashboardComponent } from './Components/dashboard/dashboard.component';
import { HTTP_INTERCEPTORS, HttpClientJsonpModule, HttpClientModule } from '@angular/common/http';
import { JwtHelperService, JWT_OPTIONS } from '@auth0/angular-jwt';
import { RegisterComponent } from './Components/register/register.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MainScreenComponent } from './Components/main-screen/main-screen.component';
import { GoogleMapsModule } from '@angular/google-maps';
import { ClientScreenComponent } from './Components/client-screen/client-screen.component';
import { AuthInterceptor } from './Core/Interceptors/auth.interceptor';
import { PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { OrderPageComponent } from './Components/order-page/order-page.component';
import { ProviderScreenComponent } from './Components/service-provider/service-provider.component';
import { ProviderOrderScreenComponent } from './Components/provider-order-screen/provider-order-screen.component';
import { ActiveOrderClientComponent } from './Components/active-order-client/active-order-client.component';
import { ActiveOrderProviderComponent } from './Components/active-order-provider/active-order-provider.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    RegisterComponent,
    MainScreenComponent,
    ClientScreenComponent,
    OrderPageComponent,
    ProviderScreenComponent,
    ProviderOrderScreenComponent,
    ActiveOrderClientComponent,
    ActiveOrderProviderComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    ReactiveFormsModule,
    GoogleMapsModule
  ],
  providers: [
    { provide: JWT_OPTIONS, useValue: JWT_OPTIONS },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }, // Add this provider
    JwtHelperService,                                // Provide JwtHelperService
  ],
  bootstrap: [AppComponent]
})

export class AppModule { }
