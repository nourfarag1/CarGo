using Microsoft.AspNetCore.SignalR;

namespace CarGo.SignalR
{
    public class NotificationHub : Hub
    {
        private static readonly Dictionary<string, string> ConnectionIdMap = new();

        public override Task OnConnectedAsync()
        {
            var connectionId = Context.ConnectionId;
            ConnectionIdMap[connectionId] = connectionId;
            Console.WriteLine($"Client connected with ID: {connectionId}");
            return base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var connectionId = Context.ConnectionId;
            if (ConnectionIdMap.ContainsKey(connectionId))
            {
                ConnectionIdMap.Remove(connectionId);
                Console.WriteLine($"Client disconnected: {connectionId}");
            }
            await base.OnDisconnectedAsync(exception);
        }

        public async Task NotifyProviders(object payload)
        {
            Console.WriteLine($"Sending notification to all providers: {payload}");
            await Clients.All.SendAsync("ReceiveNotification", payload);
        }

        public async Task SendNotificationToClient(NotificationDto notification)
        {
            if (string.IsNullOrEmpty(notification.ClientConnectionId))
            {
                Console.WriteLine("Error: ClientConnectionId is null or empty");
                return;
            }

            try
            {
                await Clients.Client(notification.ClientConnectionId)
                    .SendAsync("ReceiveClientNotification", notification);
                Console.WriteLine($"Notification sent to client: {notification.ClientConnectionId}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error sending notification: {ex.Message}");
            }
        }

        public async Task SendFinalizeOrderToClient(int orderId, string clientConnectionId)
        {
            if (string.IsNullOrEmpty(clientConnectionId))
            {
                Console.WriteLine("Error: ClientConnectionId is null or empty");
                return;
            }

            try
            {
                var notification = new
                {
                    OrderId = orderId,
                    ProviderName = Context.User?.Identity?.Name ?? "Provider" // Get actual provider name
                };

                await Clients.Client(clientConnectionId)
                    .SendAsync("OrderFinalized", notification);
                Console.WriteLine($"Finalization notification sent to client: {clientConnectionId}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error sending finalization: {ex.Message}");
            }
        }

        public async Task SendMessageToProvider(ChatMessageDto message)
        {
            if (string.IsNullOrEmpty(message.ReceiverConnectionId))
            {
                Console.WriteLine("Error: ProviderConnectionId is null or empty");
                return;
            }

            await Clients.Client(message.ReceiverConnectionId)
                .SendAsync("ReceiveMessage", new
                {
                    senderName = "Client",
                    message = message.Message
                });
            Console.WriteLine($"Message sent to provider: {message.ReceiverConnectionId}");
        }

        public async Task SendMessageToClient(ChatMessageDto message)
        {
            if (string.IsNullOrEmpty(message.ReceiverConnectionId))
            {
                Console.WriteLine("Error: ClientConnectionId is null or empty");
                return;
            }

            await Clients.Client(message.ReceiverConnectionId)
                .SendAsync("ReceiveMessage", new
                {
                    senderName = "Provider",
                    message = message.Message
                });
            Console.WriteLine($"Message sent to client: {message.ReceiverConnectionId}");
        }


        public static string GetConnectionId(string username)
        {
            return ConnectionIdMap.TryGetValue(username, out var connectionId) ? connectionId : null;
        }
    }
}