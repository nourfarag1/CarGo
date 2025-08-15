import { Component, OnInit, OnDestroy } from '@angular/core';
import { SignalRService } from '../../../Services/SignalR/signal-rservice.service';
import { Router, RouteReuseStrategy } from '@angular/router';
import { OrderServiceService } from '../../../Services/OrderService/order-service.service';

@Component({
  selector: 'app-active-order-provider',
  templateUrl: './active-order-provider.component.html',
  styleUrls: ['./active-order-provider.component.css']
})
export class ActiveOrderProviderComponent implements OnInit, OnDestroy {
  orderId = sessionStorage.getItem('OrderId') || 'OrderId';
  serviceName = sessionStorage.getItem('ServiceName') || 'Service Name';
  orderStatus = 'In Progress';
  totalPrice = sessionStorage.getItem('TotalPrice') || 'Total Price';
  clientName = sessionStorage.getItem('ClientName') || 'Client Name';
  clientContact = '123-456-7890';

  chatMessage = '';
  messages: Array<{ senderName: string; message: string }> = [];
  private clientConnectionId: string | null = null;

  constructor(private signalRService: SignalRService, private router: Router, private orderService: OrderServiceService) { }

  ngOnInit() {
    // Get client's connection ID from session storage
    this.clientConnectionId = sessionStorage.getItem('ConnId');
    console.log('Client Connection ID:', this.clientConnectionId);

    // Listen for incoming messages
    // this.signalRService.getHubConnection().on('ReceiveChatMessage', (message: any) => {
    //   console.log('Received message:', message);
    //   this.messages.push({
    //     senderName: message.sender,
    //     message: message.message
    //   });
    // });

    this.clientConnectionId = sessionStorage.getItem('clientConnId');
    console.log('Client Connection ID:', this.clientConnectionId);

    // Update the message handler to match backend response
    this.signalRService.receiveChatMessage().subscribe(message => {
      this.messages.push({
        senderName: message.senderName,
        message: message.message
      });
    });
  }

  ngOnDestroy() {
    this.signalRService.getHubConnection().off('ReceiveChatMessage');
  }

  sendMessage(): void {
    if (!this.chatMessage.trim()) {
      console.log('Message is empty');
      return;
    }

    if (!this.clientConnectionId) {
      console.error('Client connection ID is missing');
      return;
    }

    const myConnectionId = this.signalRService.getConnectionId();
    if (!myConnectionId) {
      console.error('My connection ID is missing');
      return;
    }

    console.log('Sending message to client:', {
      senderId: myConnectionId,
      receiverId: this.clientConnectionId,
      message: this.chatMessage
    });

    // Add message to local display
    this.messages.push({
      senderName: 'You',
      message: this.chatMessage
    });

    // Send message through SignalR
    this.signalRService.sendMessageToClient(
      myConnectionId,
      this.clientConnectionId,
      this.chatMessage.trim()
    );

    this.chatMessage = '';
  }

  finalizeOrder(): void {
    const status = 'CompletionRequested';

    this.orderService.updateOrderStatus(Number(this.orderId), status).subscribe({
      next: () => {
        console.log('Order was reported.');
        alert('Completion Request has been sent to the client');
        this.router.navigate(['serviceProvider']);
      },
      error: (error) => {
        console.error('Error updating order status:', error);
      }
    });
    if (this.clientConnectionId) {
      this.signalRService.finalizeOrderNotification(
        parseInt(this.orderId, 10),
        this.clientConnectionId
      );
      this.orderStatus = 'Finalized';
    }
  }

  cancelOrder(): void {
    const status = 'CanceledByProvider';

    this.orderService.updateOrderStatus(Number(this.orderId), status).subscribe({
      next: () => {
        console.log('Order was reported.');
        alert('You Canceled The order');
        this.router.navigate(['serviceProvider']);
      },
      error: (error) => {
        console.error('Error updating order status:', error);
      }
    });
    if (this.clientConnectionId) {
      this.signalRService.finalizeOrderNotification(
        parseInt(this.orderId, 10),
        this.clientConnectionId
      );
      this.orderStatus = 'Finalized';
    }
    console.log('Order canceled!');
  }
}