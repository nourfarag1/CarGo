using Microsoft.AspNetCore.SignalR;

namespace CarGo.SignalR
{
    public class RealTimeNotificationService : IRealTimeNotificationService
    {
        private readonly IHubContext<ServiceProviderHub> _hubContext;

        public RealTimeNotificationService(IHubContext<ServiceProviderHub> hubContext)
        {
            _hubContext = hubContext;
        }

        // Send client location request to all connected service providers
        public async Task NotifyProviders(string clientUsername, string location)
        {
            await _hubContext.Clients.All.SendAsync("ReceiveClientRequest", clientUsername, location);
        }

        // Update service providers' location to all clients
        public async Task UpdateServiceProviderLocation(string providerUsername, string connectionId,double latitude, double longitude)
        {
            await _hubContext.Clients.AllExcept(connectionId).SendAsync("UpdateProviderLocation", providerUsername, latitude, longitude);
        }
    }
}
