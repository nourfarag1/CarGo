    using Microsoft.AspNetCore.SignalR;

    namespace CarGo.SignalR
    {
        public class ServiceProviderHub : Hub
        {
            // Notify providers that a new client has placed a service request
            public async Task NotifyProviders(string clientUsername, string location)
            {
                // Broadcast to all connected service providers
                await Clients.All.SendAsync("ReceiveClientRequest", clientUsername, location);
            }

            // Notify clients when a service provider has updated their location or is available
            public async Task UpdateServiceProviderLocation(string providerUsername, double latitude, double longitude)
            {
                // Notify all clients (except the provider) about the updated location
                await Clients.Others.SendAsync("UpdateProviderLocation", providerUsername, latitude, longitude);
            }

        // Method to notify a client about order finalization
        public async Task SendFinalizeOrderToClient(FinalizeNotificationDto finalizeOrder)
        {
            await Clients.Client(finalizeOrder.ClientConnectionId).SendAsync("OrderFinalized", new
            {
                finalizeOrder.OrderId,
                ProviderName = "YourProviderName" // Replace with actual provider name
            });
        }

        // Method to send generic notifications to a specific client
        public async Task SendClientNotification(string clientConnectionId, string message)
        {
            await Clients.Client(clientConnectionId).SendAsync("ReceiveClientNotification", message);
        }

    }
}
