import { Component } from '@angular/core';
import { SignalRService } from '../../../Services/SignalR/signal-rservice.service';
import { Router } from '@angular/router';
import { OrderServiceService } from '../../../Services/OrderService/order-service.service';

@Component({
  selector: 'app-active-order-client',
  templateUrl: './active-order-client.component.html',
  styleUrls: ['./active-order-client.component.css'],
})
export class ActiveOrderClientComponent {
  orderId = sessionStorage.getItem('orderId') || 'OrderId';
  serviceName = sessionStorage.getItem('ServiceName') || 'Service Name';
  orderStatus = 'In Progress';
  totalPrice = sessionStorage.getItem('TotalPrice') || 'Total Price';
  providerName = sessionStorage.getItem('ProviderName') || 'Provider Name';
  providerContact = '123-456-7890';
  showFinalizationButtons = false;
  providerConnId = sessionStorage.getItem('ProviderConnId') || 'Provider Connection ID';

  chatMessage = '';
  messages: Array<{ senderName: string; message: string }> = [];

  constructor(
    private signalRService: SignalRService,
    private orderService: OrderServiceService,
    private router: Router
  ) {
    // Chat Messages
    // this.signalRService.receiveChatMessage().subscribe((msg) => {
    //   this.messages.push(msg);
    // });

    // Order Acceptance Notifications
    this.signalRService.receiveClientNotification().subscribe((notification) => {
      console.log('Received client notification:', notification);
      if (notification.orderId === parseInt(this.orderId, 10)) {
        alert(`Order accepted by ${notification.providerFullName}!`);
        this.orderStatus = 'Accepted';
        this.providerName = notification.providerFullName;
        this.totalPrice = notification.totalPrice;
        localStorage.setItem('ProviderConnId', notification.providerConnectionId);
      }
    });

    // Finalization Notifications
    this.signalRService.getHubConnection().on('OrderFinalized', (data: any) => {
      console.log('Finalization notification received:', data);
      if (data.orderId === parseInt(this.orderId, 10)) {
        this.handleOrderFinalization(data.providerName);
      }
    });
  }

  ngOnInit() {
    this.signalRService.receiveChatMessage().subscribe(msg => {
      this.messages.push(msg);
    });
  }

  cancelOrder(): void {
    console.log('Order canceled!');
  }

  sendMessage(): void {
    if (!this.chatMessage.trim()) return;

    const myConnectionId = this.signalRService.getConnectionId();
    const providerConnId = this.providerConnId;

    console.log('Connection IDs:', {
      client: myConnectionId,
      provider: providerConnId
    });

    if (myConnectionId && providerConnId) {
      const message = {
        senderName: 'You',
        message: this.chatMessage,
      };
      this.messages.push(message);

      this.signalRService.sendMessageToProvider(
        myConnectionId,
        providerConnId,
        this.chatMessage.trim()
      );
    } else {
      console.error('Missing connection IDs:', {
        client: myConnectionId,
        provider: providerConnId
      });
    }

    this.chatMessage = '';
  }

  private handleOrderFinalization(providerName: string): void {
    this.orderStatus = 'Pending Confirmation';
    this.showFinalizationButtons = true;
    alert(`Order has been finalized by ${providerName}. Please review and confirm.`);
  }

  confirmFinalization(): void {

    const status = 'Completed';

    this.orderService.updateOrderStatus(Number(this.orderId), status).subscribe({
      next: () => {
        console.log('Order status updated successfully.');
        alert('Order has been successfully completed.');
      },
      error: (error) => {
        console.error('Error updating order status:', error);
        // Optionally display an error message to the user.
      }
    });
    this.showFinalizationButtons = false;

    this.router.navigate(['/client']);
  }

  reportProblem(): void {
    const status = 'Reported';

    this.orderService.updateOrderStatus(Number(this.orderId), status).subscribe({
      next: () => {
        console.log('Order was reported.');
        alert('مية مية يا دكتور عايزين نقفل ونبي');
        this.router.navigate(['client']);
      },
      error: (error) => {
        console.error('Error updating order status:', error);
      }
    });
    this.showFinalizationButtons = false;
    this.router.navigate(['/client']);
  }
}