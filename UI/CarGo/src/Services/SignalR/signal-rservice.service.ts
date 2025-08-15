import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class SignalRService {
  private hubConnection!: signalR.HubConnection;
  private providerNotificationSubject: Subject<any> = new Subject<any>();
  private clientNotificationSubject: Subject<any> = new Subject<any>();
  private chatMessageSubject: Subject<any> = new Subject<any>();

  constructor(private http: HttpClient) {
    this.startConnection();
    this.registerNotificationHandlers();
  }

  startConnection(): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7095/hub')
      .withAutomaticReconnect()
      .build();

    this.hubConnection.start().then(() => {
      console.log('SignalR connection established');
      const currentConnectionId = this.hubConnection.connectionId;
      if (currentConnectionId) {
        console.log('Connection ID:', currentConnectionId);
        localStorage.setItem('connectionId', currentConnectionId);
      } else {
        console.error('Connection ID is null');
      }
    }).catch(err => {
      console.error('SignalR error:', err);
    });

    // Add reconnection handling
    this.hubConnection.onreconnected((connectionId) => {
      console.log('Reconnected to SignalR hub. New connection ID:', connectionId);
      if (connectionId) {
        localStorage.setItem('connectionId', connectionId);
      }
    });
  }

  getConnectionId(): string | null {
    return this.hubConnection.connectionId || localStorage.getItem('connectionId');
  }

  getHubConnection(): signalR.HubConnection {
    return this.hubConnection;
  }

  notifyProviders(payload: any): void {
    this.hubConnection
      .invoke('NotifyProviders', payload)
      .then(() => console.log('Notification sent to Providers'))
      .catch((err) => console.error('Error sending notification to Providers', err));
    console.log('Notification Payload:', payload);
  }

  updateClientConnectionId(userId: string, connectionId: any): Observable<any> {
    const headers = { 'Content-Type': 'application/json' };
    const body = JSON.stringify(connectionId);
    return this.http.put(`https://localhost:7095/api/User/UpdateConnectionId/${userId}`, body, { headers });
  }

  private registerNotificationHandlers(): void {
    // Handler for provider notifications (new orders)
    this.hubConnection.on('ReceiveNotification', (notification) => {
      console.log('Provider notification received:', notification);
      this.providerNotificationSubject.next(notification);
    });

    // Handler for client notifications (order acceptance)
    this.hubConnection.on('ReceiveClientNotification', (notification) => {
      console.log('Client notification received:', notification);
      this.clientNotificationSubject.next(notification);
    });

    // Handler for chat messages
    this.hubConnection.on('ReceiveMessage', (message) => {
      console.log('Chat message received:', message);
      this.chatMessageSubject.next(message);
    });
  }

  receiveProviderNotification() {
    return this.providerNotificationSubject.asObservable();
  }

  receiveClientNotification() {
    return this.clientNotificationSubject.asObservable();
  }

  notifyClient(
    orderId: number,
    providerId: string,
    providerLat: number,
    providerLng: number,
    providerFullName: string,
    distance: number,
    totalPrice: number,
    clientConnectionId: string,
    providerConnectionId: string
  ): void {
    if (this.hubConnection.state === signalR.HubConnectionState.Connected) {
      this.hubConnection
        .invoke('SendNotificationToClient', {
          orderId,
          providerId,
          providerLat,
          providerLng,
          providerFullName,
          distance,
          totalPrice,
          clientConnectionId,
          providerConnectionId
        })
        .then(() => {
          console.log('Notification sent successfully to client with ConnectionId:', clientConnectionId);
        })
        .catch((err) => {
          console.error('Error sending notification:', err);
        });
    } else {
      console.error('Hub connection is not in Connected state.');
    }
  }

  finalizeOrderNotification(orderId: number, clientConnectionId: string): void {
    if (this.hubConnection.state === signalR.HubConnectionState.Connected) {
      this.hubConnection
        .invoke('SendFinalizeOrderToClient', orderId, clientConnectionId)
        .then(() => {
          console.log(`Finalization notification sent for Order ID: ${orderId} to Client Connection ID: ${clientConnectionId}`);
        })
        .catch(err => {
          console.error('Error sending finalization notification:', err);
        });
    } else {
      console.error('Hub connection is not in Connected state.');
    }
  }

  receiveChatMessage(): Observable<any> {
    return this.chatMessageSubject.asObservable();
  }

  sendMessageToClient(senderId: string, receiverId: string, message: string): void {
    if (this.hubConnection.state === signalR.HubConnectionState.Connected) {
      const chatMessage = {
        senderConnectionId: senderId,
        receiverConnectionId: receiverId,
        message: message
      };
      this.hubConnection
        .invoke('SendMessageToClient', chatMessage)  // Send the full DTO
        .catch(err => console.error('Error sending message:', err));
    }
  }

  sendMessageToProvider(senderId: string, receiverId: string, message: string): void {
    if (this.hubConnection.state === signalR.HubConnectionState.Connected) {
      const chatMessage = {
        senderConnectionId: senderId,
        receiverConnectionId: receiverId,
        message: message
      };
      this.hubConnection
        .invoke('SendMessageToProvider', chatMessage)  // Send the full DTO
        .catch(err => console.error('Error sending message:', err));
    }
  }
}