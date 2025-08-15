namespace CarGo.SignalR
{
    public class NotificationDto
    {
        public int OrderId { get; set; }
        public string ProviderId { get; set; }
        public double ProviderLat { get; set; }
        public double ProviderLng { get; set; }
        public string ProviderFullName { get; set; }
        public double Distance { get; set; }
        public decimal TotalPrice { get; set; }
        public string ClientConnectionId { get; set; }
        public string ProviderConnectionId { get; set; }
    }
}
