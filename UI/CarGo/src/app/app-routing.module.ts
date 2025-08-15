import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './Components/login/login.component';
import { DashboardComponent } from './Components/dashboard/dashboard.component';
import { AuthGuard } from './AuthGuard/auth.guard';
import { RegisterComponent } from './Components/register/register.component';
import { MainScreenComponent } from './Components/main-screen/main-screen.component';
import { ClientScreenComponent } from './Components/client-screen/client-screen.component';
import { OrderPageComponent } from './Components/order-page/order-page.component';
import { ProviderScreenComponent } from './Components/service-provider/service-provider.component';
import { ProviderOrderScreenComponent } from './Components/provider-order-screen/provider-order-screen.component';
import { ActiveOrderClientComponent } from './Components/active-order-client/active-order-client.component';
import { ActiveOrderProviderComponent } from './Components/active-order-provider/active-order-provider.component';

const routes: Routes = [
  { path: '', component: MainScreenComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'client',
    component: ClientScreenComponent,
    canActivate: [AuthGuard],
    data: { role: 'Client' }
  },
  {
    path: 'order',
    component: OrderPageComponent,
    canActivate: [AuthGuard],
    data: { role: 'Client' }
  },
  {
    path: 'serviceProvider',
    component: ProviderScreenComponent,
    canActivate: [AuthGuard],
    data: { role: 'ServiceProvider' }
  },
  {
    path: 'providerOrder',
    component: ProviderOrderScreenComponent,
    canActivate: [AuthGuard],
    data: { role: 'ServiceProvider' }
  },
  {
    path: 'active-order-client',
    component: ActiveOrderClientComponent,
    canActivate: [AuthGuard],
    data: { role: 'Client' }
  },
  {
    path: 'active-order-provider',
    component: ActiveOrderProviderComponent,
    canActivate: [AuthGuard],
    data: { role: 'ServiceProvider' }
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    data: { role: ['Client', 'ServiceProvider'] }
  },
  // Catch-all route for undefined paths
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }