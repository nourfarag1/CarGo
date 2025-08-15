namespace CarGo.SignalR
{
    public interface IRealTimeNotificationService
    {
        Task NotifyProviders(string clientUsername, string location);
        Task UpdateServiceProviderLocation(string providerUsername, string connectionId,double latitude, double longitude);
    }
}
